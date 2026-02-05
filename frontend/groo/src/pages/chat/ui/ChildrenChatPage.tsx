import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Mic } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import treeBasic from "../assets/tree_basic.png";
import tree1 from "../assets/tree_1.png";
import tree2 from "../assets/tree_2.png";
import tree3 from "../assets/tree_3.png";
import treeSpeaking from "../assets/tree_speaking.png";

type WhisperSegment = {
  start?: number;
  end?: number;
  text?: string;
  completed?: boolean;
};

type WhisperMessage = {
  status?: string;
  message?: string;
  segments?: WhisperSegment[];
};

const OUTPUT_SAMPLE_RATE = 16000;
const LLM_TEMPERATURE = 0.5;
const LLM_MAX_TOKENS = 120;
const SENTENCE_MIN_CHARS = 6;
const SENTENCE_MAX_CHARS = 80;
const STREAM_FIRST_CHUNK_TIMEOUT_MS = 5000;
const DEDUPE_WINDOW_MS = 7000;
const DEDUPE_CACHE_LIMIT = 60;

const ENV_HTTP_BASE = import.meta.env.VITE_AI_BASE_URL as string | undefined;
const ENV_WS_BASE = import.meta.env.VITE_AI_WS_URL as string | undefined;
const HTTP_BASE = ENV_HTTP_BASE ? ENV_HTTP_BASE.replace(/\/$/, "") : "";
const WS_BASE = ENV_WS_BASE ? ENV_WS_BASE.replace(/\/$/, "") : "";

const buildHttpUrl = (path: string) =>
  HTTP_BASE ? `${HTTP_BASE}${path}` : path;

const buildWsUrl = () => {
  if (WS_BASE) {
    return WS_BASE.endsWith("/ws") ? WS_BASE : `${WS_BASE}/ws`;
  }
  if (HTTP_BASE) {
    const wsBase = HTTP_BASE.replace(/^http/, "ws");
    return wsBase.endsWith("/ws") ? wsBase : `${wsBase}/ws`;
  }
  const origin = window.location.origin.replace(/^http/, "ws");
  return `${origin}/ws`;
};

const normalizeText = (text: string) => text.trim().replace(/[\s\.,!?~]/g, "");

const splitByBoundary = (buffer: string) => {
  const sentences: string[] = [];
  let lastIndex = 0;
  for (let i = 0; i < buffer.length; i += 1) {
    const ch = buffer[i];
    if (ch === "\n" || ch === "." || ch === "!" || ch === "?" || ch === "…" || ch === "。") {
      const chunk = buffer.slice(lastIndex, i + 1);
      if (chunk.trim()) sentences.push(chunk);
      lastIndex = i + 1;
    }
  }
  return { sentences, remainder: buffer.slice(lastIndex) };
};

const downsampleBuffer = (
  buffer: Float32Array,
  inputSampleRate: number,
  outputSampleRate: number,
) => {
  if (outputSampleRate === inputSampleRate) return buffer;
  const sampleRateRatio = inputSampleRate / outputSampleRate;
  const newLength = Math.round(buffer.length / sampleRateRatio);
  const result = new Float32Array(newLength);
  let offsetResult = 0;
  let offsetBuffer = 0;
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * sampleRateRatio);
    let sum = 0;
    let count = 0;
    for (
      let i = offsetBuffer;
      i < nextOffsetBuffer && i < buffer.length;
      i += 1
    ) {
      sum += buffer[i];
      count += 1;
    }
    result[offsetResult] = count ? sum / count : 0;
    offsetResult += 1;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
};

const ChildrenChatPage = () => {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [currentTree, setCurrentTree] = useState(treeBasic);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const isRecordingRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const serverReadyRef = useRef(false);
  const isStartingRef = useRef(false);
  const shouldStopRef = useRef(false);
  const ttsQueueRef = useRef<string[]>([]);
  const ttsBusyRef = useRef(false);
  const ttsSpeakingRef = useRef(false);
  const llmQueueRef = useRef<string[]>([]);
  const llmBusyRef = useRef(false);
  const llmQueuedRef = useRef<Set<string>>(new Set());
  const recentTextRef = useRef<Map<string, number>>(new Map());
  const seenSegmentsRef = useRef<Set<string>>(new Set());
  const lastFinalTextRef = useRef("");
  const playbackContextRef = useRef<AudioContext | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const zeroGainRef = useRef<GainNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // 캐릭터 이미지 순환 로직
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;

    if (isSpeaking) {
      setCurrentTree(treeSpeaking);
      return () => {
        if (interval) clearInterval(interval);
      };
    }

    if (isRecording) {
      const images = [tree3, tree2, tree1];
      let index = 0;

      // ?? ? ?? ???? ??
      setCurrentTree(images[0]);

      interval = setInterval(() => {
        index = (index + 1) % images.length;
        setCurrentTree(images[index]);
      }, 500); // 0.5? ??
    } else {
      setCurrentTree(treeBasic);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording, isSpeaking]);

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  const resetSession = useCallback(() => {
    seenSegmentsRef.current.clear();
    lastFinalTextRef.current = "";
    ttsQueueRef.current = [];
    llmQueueRef.current = [];
    llmQueuedRef.current.clear();
    recentTextRef.current.clear();
  }, []);

  const isRecentDuplicate = useCallback((text: string) => {
    const now = Date.now();
    const recent = recentTextRef.current;
    const prev = recent.get(text);
    if (prev && now - prev < DEDUPE_WINDOW_MS) return true;
    recent.set(text, now);
    if (recent.size > DEDUPE_CACHE_LIMIT) {
      const entries = Array.from(recent.entries()).sort((a, b) => a[1] - b[1]);
      const overflow = entries.length - DEDUPE_CACHE_LIMIT;
      for (let i = 0; i < overflow; i += 1) {
        recent.delete(entries[i][0]);
      }
    }
    return false;
  }, []);

  const playTts = useCallback(async (text: string) => {
    if (!text || shouldStopRef.current) return;
    ttsQueueRef.current.push(text);
    if (ttsBusyRef.current) return;
    ttsBusyRef.current = true;
    ttsSpeakingRef.current = true;
    setIsSpeaking(true);
    try {
      while (ttsQueueRef.current.length) {
        if (shouldStopRef.current) {
          ttsQueueRef.current = [];
          break;
        }
        const nextText = ttsQueueRef.current.shift();
        if (!nextText) continue;
        try {
          const resp = await fetch(buildHttpUrl("/ai/tts"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: nextText }),
          });
          const contentType = resp.headers.get("content-type") || "";
          if (!resp.ok || contentType.includes("application/json")) {
            const errText = await resp.text();
            console.error("[TTS error]", errText);
            continue;
          }
          const audioData = await resp.arrayBuffer();
          if (
            !playbackContextRef.current ||
            playbackContextRef.current.state === "closed"
          ) {
            const AudioContextCtor =
              window.AudioContext ||
              (
                window as typeof window & {
                  webkitAudioContext?: typeof AudioContext;
                }
              ).webkitAudioContext;
            if (!AudioContextCtor) {
              console.error("AudioContext not supported");
              return;
            }
            playbackContextRef.current = new AudioContextCtor();
          }
          await playbackContextRef.current.resume();
          const audioBuffer = await playbackContextRef.current.decodeAudioData(
            audioData.slice(0),
          );
          const sourceNode = playbackContextRef.current.createBufferSource();
          sourceNode.buffer = audioBuffer;
          sourceNode.connect(playbackContextRef.current.destination);
          await new Promise<void>((resolve) => {
            sourceNode.onended = () => resolve();
            sourceNode.start();
          });
        } catch (err) {
          console.error("[TTS error]", err);
        }
      }
    } finally {
      ttsBusyRef.current = false;
      ttsSpeakingRef.current = false;
      setIsSpeaking(false);
    }
  }, []);

  const processLlmQueue = useCallback(async () => {
    if (llmBusyRef.current || llmQueueRef.current.length === 0) return;
    llmBusyRef.current = true;
    try {
      while (llmQueueRef.current.length) {
        if (shouldStopRef.current) {
          llmQueueRef.current = [];
          llmQueuedRef.current.clear();
          break;
        }
        const text = llmQueueRef.current.shift();
        if (!text) continue;
        llmQueuedRef.current.delete(normalizeText(text));
        try {
          const controller = new AbortController();
          const streamResp = await fetch(buildHttpUrl("/ai/chat/stream"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              persona: "child",
              messages: [{ role: "user", content: text }],
              temperature: LLM_TEMPERATURE,
              max_tokens: LLM_MAX_TOKENS,
              stream: true,
            }),
            signal: controller.signal,
          });

          const streamContentType =
            streamResp.headers.get("content-type") ?? "";
          if (
            !streamResp.ok ||
            !streamResp.body ||
            !streamContentType.includes("text/event-stream")
          ) {
            throw new Error(`stream failed: ${streamResp.status}`);
          }

          const reader = streamResp.body.getReader();
          const decoder = new TextDecoder();
          let buffer = "";
          let reply = "";
          let ttsBuffer = "";
          let firstChunk = true;

          while (true) {
            if (shouldStopRef.current) {
              controller.abort();
              break;
            }
            const { value, done } = await (firstChunk
              ? Promise.race([
                  reader.read(),
                  new Promise<never>((_, reject) =>
                    setTimeout(
                      () => reject(new Error("stream timeout")),
                      STREAM_FIRST_CHUNK_TIMEOUT_MS
                    )
                  ),
                ])
              : reader.read());
            firstChunk = false;
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() ?? "";
            for (const rawLine of lines) {
              const line = rawLine.trim();
              if (!line.startsWith("data:")) continue;
              const data = line.slice(5).trim();
              if (!data) continue;
              if (data === "[DONE]") {
                buffer = "";
                break;
              }
              let payload: {
                choices?: Array<{ delta?: { content?: string } }>;
              };
              try {
                payload = JSON.parse(data);
              } catch (err) {
                continue;
              }
              const delta = payload?.choices?.[0]?.delta?.content ?? "";
              if (!delta) continue;
              reply += delta;
              ttsBuffer += delta;
              const { sentences, remainder } = splitByBoundary(ttsBuffer);
              ttsBuffer = remainder;
              for (const sentence of sentences) {
                const trimmed = sentence.trim();
                if (trimmed.length < SENTENCE_MIN_CHARS) continue;
                void playTts(trimmed);
              }
              if (ttsBuffer.length >= SENTENCE_MAX_CHARS) {
                const cut = ttsBuffer.lastIndexOf(" ");
                const chunk =
                  cut > SENTENCE_MIN_CHARS
                    ? ttsBuffer.slice(0, cut)
                    : ttsBuffer;
                ttsBuffer = cut > SENTENCE_MIN_CHARS ? ttsBuffer.slice(cut + 1) : "";
                const trimmed = chunk.trim();
                if (trimmed.length >= SENTENCE_MIN_CHARS) {
                  void playTts(trimmed);
                }
              }
            }
          }

          const tail = ttsBuffer.trim();
          if (tail.length >= SENTENCE_MIN_CHARS) {
            void playTts(tail);
          }
          if (reply) {
            console.info("[LLM reply]", reply);
          }
        } catch (err) {
          console.error("[LLM error]", err);
          try {
            const resp = await fetch(buildHttpUrl("/ai/chat"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                persona: "child",
                messages: [{ role: "user", content: text }],
                temperature: LLM_TEMPERATURE,
                max_tokens: LLM_MAX_TOKENS,
              }),
            });
            const data = (await resp.json()) as {
              choices?: Array<{ message?: { content?: string } }>;
            };
            const reply =
              data?.choices && data.choices[0]?.message?.content
                ? data.choices[0].message.content
                : "";
            if (reply) {
              console.info("[LLM reply]", reply);
              void playTts(reply);
            }
          } catch (fallbackErr) {
            console.error("[LLM fallback error]", fallbackErr);
          }
        }
      }
    } finally {
      llmBusyRef.current = false;
    }
  }, [playTts]);

  const enqueueLlm = useCallback(
    (text: string) => {
      const cleaned = normalizeText(text);
      if (!cleaned) return;
      if (cleaned === lastFinalTextRef.current) return;
      if (llmQueuedRef.current.has(cleaned)) return;
      if (isRecentDuplicate(cleaned)) return;
      lastFinalTextRef.current = cleaned;
      llmQueuedRef.current.add(cleaned);
      llmQueueRef.current.push(text);
      void processLlmQueue();
    },
    [isRecentDuplicate, processLlmQueue]
  );

  const buildOptions = useCallback(() => {
    const uid =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    return {
      uid,
      language: "ko",
      task: "transcribe",
      model: "tiny",
      use_vad: true,
      send_last_n_segments: 1,
      no_speech_thresh: 0.9,
      clip_audio: false,
      same_output_threshold: 7,
      enable_translation: false,
      target_language: "fr",
      persona: "child",
    };
  }, []);

  const handleMessage = useCallback(
    (event: MessageEvent) => {
      let payload: unknown = event.data;
      try {
        if (typeof payload === "string") {
          payload = JSON.parse(payload);
        } else if (payload instanceof ArrayBuffer) {
          payload = JSON.parse(new TextDecoder().decode(payload));
        } else {
          return;
        }
      } catch (err) {
        return;
      }

      const data = payload as WhisperMessage;
      if (data.message === "SERVER_READY") {
        serverReadyRef.current = true;
      }

      if (Array.isArray(data.segments)) {
        for (const segment of data.segments) {
          if (!segment?.text) continue;
          if (segment.completed) {
            const key = `${segment.start}-${segment.end}-${segment.text}-${segment.completed}`;
            if (!seenSegmentsRef.current.has(key)) {
              seenSegmentsRef.current.add(key);
              console.info("[STT]", segment.text);
              enqueueLlm(segment.text);
            }
          }
        }
      }
    },
    [enqueueLlm],
  );

  const startMicStream = useCallback(async () => {
    const audioConstraints: MediaTrackConstraints = {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    };
    const mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: audioConstraints,
    });
    mediaStreamRef.current = mediaStream;

    const AudioContextCtor =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) {
      throw new Error("AudioContext not supported");
    }
    const audioContext = new AudioContextCtor();
    audioContextRef.current = audioContext;
    const source = audioContext.createMediaStreamSource(mediaStream);
    sourceRef.current = source;
    const processor = audioContext.createScriptProcessor(4096, 1, 1);
    processorRef.current = processor;
    source.connect(processor);
    const zeroGain = audioContext.createGain();
    zeroGain.gain.value = 0;
    zeroGainRef.current = zeroGain;
    processor.connect(zeroGain);
    zeroGain.connect(audioContext.destination);

    const inputSampleRate = audioContext.sampleRate;
    processor.onaudioprocess = (event: AudioProcessingEvent) => {
      const ws = wsRef.current;
      if (!ws || ws.readyState !== WebSocket.OPEN || !serverReadyRef.current)
        return;
      if (shouldStopRef.current) return;
      if (ttsSpeakingRef.current) return;
      const input = event.inputBuffer.getChannelData(0);
      const downsampled = downsampleBuffer(
        input,
        inputSampleRate,
        OUTPUT_SAMPLE_RATE,
      );
      ws.send(downsampled.buffer);
    };
  }, []);

  const stopMicStream = useCallback(() => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (zeroGainRef.current) {
      zeroGainRef.current.disconnect();
      zeroGainRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
  }, []);

  const stopPipeline = useCallback(() => {
    shouldStopRef.current = true;
    serverReadyRef.current = false;
    stopMicStream();
    const ws = wsRef.current;
    if (ws) {
      if (ws.readyState === WebSocket.OPEN) {
        const endMsg = new TextEncoder().encode("END_OF_AUDIO");
        ws.send(endMsg);
      }
      if (
        ws.readyState === WebSocket.OPEN ||
        ws.readyState === WebSocket.CONNECTING
      ) {
        ws.close();
      }
    }
    wsRef.current = null;
    isStartingRef.current = false;
  }, [stopMicStream]);

  const startPipeline = useCallback(async () => {
    if (isStartingRef.current || wsRef.current) return;
    shouldStopRef.current = false;
    isStartingRef.current = true;
    serverReadyRef.current = false;
    resetSession();

    const wsUrl = buildWsUrl();
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;
    ws.binaryType = "arraybuffer";

    ws.onopen = async () => {
      isStartingRef.current = false;
      try {
        ws.send(JSON.stringify(buildOptions()));
        await startMicStream();
      } catch (err) {
        console.error("[STT start error]", err);
        stopPipeline();
        if (isRecordingRef.current) {
          setIsRecording(false);
        }
      }
    };

    ws.onmessage = handleMessage;
    ws.onerror = (event) => {
      console.error("[WS error]", event);
      isStartingRef.current = false;
      stopPipeline();
      if (isRecordingRef.current) {
        setIsRecording(false);
      }
    };
    ws.onclose = () => {
      serverReadyRef.current = false;
      isStartingRef.current = false;
      if (isRecordingRef.current) {
        setIsRecording(false);
      }
    };
  }, [buildOptions, handleMessage, resetSession, startMicStream, stopPipeline]);

  useEffect(() => {
    return () => {
      stopPipeline();
    };
  }, [stopPipeline]);

  const toggleRecording = () => {
    if (isRecordingRef.current) {
      stopPipeline();
      setIsRecording(false);
      return;
    }
    setIsRecording(true);
    startPipeline().catch((err) => {
      console.error("[Start error]", err);
      setIsRecording(false);
    });
  };

  return (
    <div style={styles.container}>
      {/* 뒤로가기 버튼 */}
      <button
        style={styles.backButton}
        onClick={() => navigate("/main/children")}
      >
        <ArrowLeft size={28} color="#FFFFFF" strokeWidth={3} />
      </button>

      {/* 캐릭터 이름 */}
      <h1 style={styles.title}>쑥쑥이</h1>

      {/* 캐릭터 이미지 */}
      <div style={styles.imageContainer}>
        <motion.img
          key={isRecording ? currentTree : "basic"}
          src={currentTree}
          alt="Ssukssuki"
          style={styles.image}
          initial={{ opacity: 0.8 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
        />
      </div>

      {/* 인사말 */}
      <div style={styles.greetingContainer}>
        <p style={styles.greeting}>안녕하세요.</p>
        <p style={styles.greeting}>오늘은 어떤 하루였나요?</p>
      </div>

      {/* 마이크 버튼 영역 */}
      <div style={styles.micControlArea}>
        <div style={styles.rippleContainer}>
          {/* 애니메이션 물결 효과 */}
          <AnimatePresence>
            {isRecording && (
              <>
                <motion.div
                  initial={{ scale: 0.8, opacity: 0.5 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                  style={styles.animatedRipple}
                />
                <motion.div
                  initial={{ scale: 0.8, opacity: 0.5 }}
                  animate={{ scale: 1.4, opacity: 0 }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeOut",
                    delay: 0.6,
                  }}
                  style={styles.animatedRipple}
                />
              </>
            )}
          </AnimatePresence>

          <div style={styles.rippleOuter}>
            <div style={styles.rippleInner}>
              <button
                style={{
                  ...styles.micButton,
                  ...(isRecording ? styles.micButtonActive : {}),
                }}
                onClick={toggleRecording}
              >
                <motion.div
                  animate={isRecording ? { scale: [1, 1.2, 1] } : {}}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                  }}
                >
                  <Mic size={40} color="#FFFFFF" />
                </motion.div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#FFFFFF",
    height: "100vh",
    width: "100%",
    maxWidth: "450px",
    margin: "0 auto",
    position: "relative" as const,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    padding: "60px 20px 20px 20px", // 하단 패딩 조절
    boxSizing: "border-box" as const,
    overflow: "hidden",
  },
  backButton: {
    position: "absolute" as const,
    top: "30px",
    left: "20px",
    width: "45px",
    height: "45px",
    borderRadius: "50%",
    backgroundColor: "#A5B68D",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    zIndex: 10, // 다른 요소 위에 표시
  },
  title: {
    fontSize: "30px",
    fontWeight: "bold",
    color: "#A5B68D",
    marginTop: "5px",
    marginBottom: "5px",
    fontFamily: "NanumBarunGothic",
    flexShrink: 0,
  },
  imageContainer: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    minHeight: 0,
    padding: "10px 0",
  },
  image: {
    maxWidth: "100%",
    height: "auto",
    maxHeight: "100%", // 이미지 컨테이너가 가질 수 있는 최대 크기 사용
    objectFit: "contain" as const,
  },
  greetingContainer: {
    textAlign: "center" as const,
    marginTop: "5px",
    marginBottom: "15px", // 간격 축소
    flexShrink: 0,
  },
  greeting: {
    fontSize: "18px", // 크기 축소
    color: "#52C41A",
    margin: "1px 0",
    fontWeight: "600",
    lineHeight: "1.2",
  },
  micControlArea: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: "10px", // 바닥에서 약간만 띄움
    flexShrink: 0,
  },
  rippleContainer: {
    position: "relative" as const,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: "160px",
    height: "160px",
  },
  animatedRipple: {
    position: "absolute" as const,
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    backgroundColor: "#52C41A",
    zIndex: 0,
  },
  rippleOuter: {
    position: "relative" as const,
    zIndex: 1,
    width: "160px",
    height: "160px",
    borderRadius: "50%",
    backgroundColor: "rgba(82, 196, 26, 0.1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  rippleInner: {
    width: "130px",
    height: "130px",
    borderRadius: "50%",
    backgroundColor: "rgba(82, 196, 26, 0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  micButton: {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    background: "radial-gradient(circle at center, #52C41A 0%, #73D13D 100%)",
    border: "2px solid rgba(255, 255, 255, 0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(135, 189, 148, 0.4)",
    transition: "all 0.3s ease",
  },
  micButtonActive: {
    background: "radial-gradient(circle at center, #FF8080 0%, #FF4D4D 100%)",
    boxShadow: "0 0 30px rgba(255, 77, 77, 0.6)",
    transform: "scale(1.1)",
  },
};

export default ChildrenChatPage;
