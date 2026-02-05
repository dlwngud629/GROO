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

type Phase =
  | "idle"
  | "connecting"
  | "listening"
  | "thinking"
  | "speaking"
  | "error";

type ChatMessage = {
  id: string;
  role: "user" | "bot";
  text: string;
};

const OUTPUT_SAMPLE_RATE = 16000;
const LLM_TEMPERATURE = 0.5;
const LLM_MAX_TOKENS = 120;
const PARTIAL_SEND_MIN_LENGTH = 8;
const PARTIAL_SEND_INTERVAL_MS = 900;
const DEDUPE_WINDOW_MS = 7000;
const DEDUPE_CACHE_LIMIT = 60;
const SENTENCE_MIN_CHARS = 6;
const SENTENCE_MAX_CHARS = 80;
const STREAM_FIRST_CHUNK_TIMEOUT_MS = 5000;
const PHASE_LABELS: Record<Phase, string> = {
  idle: "대기 중",
  connecting: "연결 중...",
  listening: "듣는 중...",
  thinking: "생각 중...",
  speaking: "말하는 중...",
  error: "문제 발생",
};

const ENV_HTTP_BASE = import.meta.env.VITE_AI_BASE_URL as string | undefined;
const ENV_WS_BASE = import.meta.env.VITE_AI_WS_URL as string | undefined;
const IS_PROD = import.meta.env.MODE === "production";
const isLocalBase = (value?: string) =>
  !!value && /(localhost|127\.0\.0\.1)/i.test(value);
const normalizeBase = (value?: string) => {
  if (!value) return "";
  if (IS_PROD && isLocalBase(value)) return "";
  return value.replace(/\/$/, "");
};
const HTTP_BASE = normalizeBase(ENV_HTTP_BASE);
const WS_BASE = normalizeBase(ENV_WS_BASE);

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
    if (ch === "\n" || ch === "." || ch === "!" || ch === "?" || ch === "…" || ch === "。" ) {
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

const ParentChatPage = () => {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [currentTree, setCurrentTree] = useState(treeBasic);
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
  const lastPartialSentAtRef = useRef(0);
  const playbackContextRef = useRef<AudioContext | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const zeroGainRef = useRef<GainNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [statusText, setStatusText] = useState(PHASE_LABELS.idle);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatExpanded, setIsChatExpanded] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [inputLevel, setInputLevel] = useState(0);
  const inputLevelRef = useRef(0);
  const meterRafRef = useRef<number | null>(null);

  const setPhaseStatus = useCallback((nextPhase: Phase) => {
    setPhase(nextPhase);
    setStatusText(PHASE_LABELS[nextPhase]);
  }, []);

  const addChatMessage = useCallback((role: ChatMessage["role"], text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return null;
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setChatMessages((prev) => [...prev, { id, role, text: trimmed }]);
    return id;
  }, []);

  const addChatMessageAllowEmpty = useCallback(
    (role: ChatMessage["role"], text: string) => {
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      setChatMessages((prev) => [...prev, { id, role, text }]);
      return id;
    },
    []
  );

  const updateChatMessage = useCallback((id: string, text: string) => {
    setChatMessages((prev) =>
      prev.map((message) => (message.id === id ? { ...message, text } : message))
    );
  }, []);

  const startMeter = useCallback(() => {
    if (meterRafRef.current !== null) return;
    const tick = () => {
      setInputLevel(inputLevelRef.current);
      meterRafRef.current = requestAnimationFrame(tick);
    };
    meterRafRef.current = requestAnimationFrame(tick);
  }, []);

  const stopMeter = useCallback(() => {
    if (meterRafRef.current !== null) {
      cancelAnimationFrame(meterRafRef.current);
      meterRafRef.current = null;
    }
    inputLevelRef.current = 0;
    setInputLevel(0);
  }, []);

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  useEffect(() => {
    switch (phase) {
      case "speaking":
        setCurrentTree(treeSpeaking);
        break;
      case "thinking":
        setCurrentTree(tree2);
        break;
      case "listening":
      case "connecting":
        setCurrentTree(tree1);
        break;
      case "error":
      case "idle":
      default:
        setCurrentTree(treeBasic);
        break;
    }
  }, [phase]);

  const resetSession = useCallback(() => {
    seenSegmentsRef.current.clear();
    lastFinalTextRef.current = "";
    lastPartialSentAtRef.current = 0;
    ttsQueueRef.current = [];
    llmQueueRef.current = [];
    llmQueuedRef.current.clear();
    recentTextRef.current.clear();
    setChatMessages([]);
    setLiveTranscript("");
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

  const playTts = useCallback(
    async (text: string) => {
      if (!text || shouldStopRef.current) return;
      ttsQueueRef.current.push(text);
      if (ttsBusyRef.current) return;
      ttsBusyRef.current = true;
      ttsSpeakingRef.current = true;
      try {
        while (ttsQueueRef.current.length) {
          if (shouldStopRef.current) {
            ttsQueueRef.current = [];
            break;
          }
          const nextText = ttsQueueRef.current.shift();
          if (!nextText) continue;
          try {
            setPhaseStatus("speaking");
            setLiveTranscript("");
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
            const audioBuffer =
              await playbackContextRef.current.decodeAudioData(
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
        if (!shouldStopRef.current) {
          setPhaseStatus(isRecordingRef.current ? "listening" : "idle");
        }
      }
    },
    [setPhaseStatus],
  );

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
          setPhaseStatus("thinking");
          const controller = new AbortController();
          const streamResp = await fetch(buildHttpUrl("/ai/chat/stream"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              persona: "parent",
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
          const botId = addChatMessageAllowEmpty("bot", "");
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
              updateChatMessage(botId, reply);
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
          if (!reply.trim()) {
            updateChatMessage(botId, "");
          }
        } catch (err) {
          console.error("[LLM error]", err);
          try {
            const resp = await fetch(buildHttpUrl("/ai/chat"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                persona: "parent",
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
              addChatMessage("bot", reply);
              void playTts(reply);
            }
          } catch (fallbackErr) {
            console.error("[LLM fallback error]", fallbackErr);
          }
        }
      }
    } finally {
      llmBusyRef.current = false;
      if (!shouldStopRef.current && !ttsSpeakingRef.current) {
        setPhaseStatus(isRecordingRef.current ? "listening" : "idle");
      }
    }
  }, [addChatMessage, playTts, setPhaseStatus]);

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
      persona: "parent",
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
        setPhaseStatus("listening");
      }

      if (ttsSpeakingRef.current) {
        setLiveTranscript("");
        return;
      }

      if (Array.isArray(data.segments)) {
        for (const segment of data.segments) {
          if (!segment?.text) continue;
          const hasCompletedFlag = typeof segment.completed === "boolean";
          const isFinal = hasCompletedFlag ? segment.completed : false;
          if (!isFinal) {
            setLiveTranscript(segment.text);
            const normalized = normalizeText(segment.text);
            if (!normalized) continue;
            if (segment.text.trim().length < PARTIAL_SEND_MIN_LENGTH) continue;
            const now = Date.now();
            if (now - lastPartialSentAtRef.current < PARTIAL_SEND_INTERVAL_MS)
              continue;
            if (normalized === lastFinalTextRef.current) continue;
            lastPartialSentAtRef.current = now;
            addChatMessage("user", segment.text);
            enqueueLlm(segment.text);
            continue;
          }

          const key = `${segment.start}-${segment.end}-${segment.text}-${segment.completed}`;
          if (!seenSegmentsRef.current.has(key)) {
            seenSegmentsRef.current.add(key);
            console.info("[STT]", segment.text);
            addChatMessage("user", segment.text);
            enqueueLlm(segment.text);
            setLiveTranscript("");
          }
        }
      }
    },
    [addChatMessage, enqueueLlm, setPhaseStatus],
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
      if (!ws || ws.readyState !== WebSocket.OPEN || !serverReadyRef.current) {
        inputLevelRef.current = Math.max(0, inputLevelRef.current - 0.05);
        return;
      }
      if (shouldStopRef.current) {
        inputLevelRef.current = 0;
        return;
      }
      if (ttsSpeakingRef.current) {
        inputLevelRef.current = Math.max(0, inputLevelRef.current - 0.1);
        return;
      }
      const input = event.inputBuffer.getChannelData(0);
      let sum = 0;
      for (let i = 0; i < input.length; i += 1) {
        sum += input[i] * input[i];
      }
      const rms = Math.sqrt(sum / input.length);
      const normalized = Math.min(1, rms * 3.2);
      inputLevelRef.current = inputLevelRef.current * 0.75 + normalized * 0.25;
      const downsampled = downsampleBuffer(
        input,
        inputSampleRate,
        OUTPUT_SAMPLE_RATE,
      );
      ws.send(downsampled.buffer);
    };
    setPhaseStatus("listening");
    startMeter();
  }, [setPhaseStatus, startMeter]);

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
    stopMeter();
  }, [stopMeter]);

  const stopPipeline = useCallback(() => {
    shouldStopRef.current = true;
    serverReadyRef.current = false;
    ttsQueueRef.current = [];
    llmQueueRef.current = [];
    llmQueuedRef.current.clear();
    recentTextRef.current.clear();
    setLiveTranscript("");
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
    setPhaseStatus("idle");
  }, [setPhaseStatus, stopMicStream]);

  const startPipeline = useCallback(async () => {
    if (isStartingRef.current || wsRef.current) return;
    shouldStopRef.current = false;
    isStartingRef.current = true;
    serverReadyRef.current = false;
    setPhaseStatus("connecting");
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
        setPhaseStatus("error");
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
      setPhaseStatus("error");
      if (isRecordingRef.current) {
        setIsRecording(false);
      }
    };
    ws.onclose = () => {
      serverReadyRef.current = false;
      isStartingRef.current = false;
      setPhaseStatus(shouldStopRef.current ? "idle" : "error");
      if (isRecordingRef.current) {
        setIsRecording(false);
      }
    };
  }, [
    buildOptions,
    handleMessage,
    resetSession,
    setPhaseStatus,
    startMicStream,
    stopPipeline,
  ]);

  useEffect(() => {
    return () => {
      stopPipeline();
    };
  }, [stopPipeline]);

  const toggleRecording = () => {
    if (isRecordingRef.current) {
      stopPipeline();
      setIsRecording(false);
      setPhaseStatus("idle");
      return;
    }
    setIsRecording(true);
    startPipeline().catch((err) => {
      console.error("[Start error]", err);
      setPhaseStatus("error");
      setIsRecording(false);
    });
  };

  const previewMessages = chatMessages.slice(-2);
  const chatPreviewTitle = previewMessages.length
    ? "최근 대화"
    : "대화 시작하기";
  const micScale = isRecording ? 1 + inputLevel * 0.25 : 1;
  const micShadow = isRecording
    ? `0 12px ${18 + inputLevel * 22}px rgba(88, 160, 110, ${0.25 + inputLevel * 0.4})`
    : "0 10px 18px rgba(120, 150, 120, 0.18)";
  const rippleOuterScale = isRecording ? 1 + inputLevel * 0.18 : 1;
  const rippleInnerScale = isRecording ? 1 + inputLevel * 0.12 : 1;
  const showLiveTranscript = isRecording && liveTranscript.trim().length > 0;

  return (
    <div style={styles.container}>
      <button
        style={styles.backButton}
        onClick={() => navigate("/main/parent")}
      >
        <ArrowLeft size={28} color="#FFFFFF" strokeWidth={3} />
      </button>

      <h1 style={styles.title}>쑥쑥이</h1>

      <div style={styles.imageContainer}>
        <motion.img
          key={currentTree}
          src={currentTree}
          alt="Ssukssuki"
          style={styles.image}
          initial={{ opacity: 0.9 }}
          animate={
            phase === "listening" || phase === "speaking"
              ? { scale: [1, 1.02, 1], opacity: 1 }
              : { scale: 1, opacity: 1 }
          }
          transition={
            phase === "listening" || phase === "speaking"
              ? { duration: 3, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.3 }
          }
        />
      </div>

      <button
        type="button"
        style={styles.chatPreview}
        onClick={() => setIsChatExpanded(true)}
      >
        <div style={styles.chatPreviewHeader}>
          <span style={styles.chatPreviewTitle}>{chatPreviewTitle}</span>
          <span style={styles.chatPreviewBadge}>전체 보기</span>
        </div>
        {previewMessages.length === 0 ? (
          <div style={styles.chatPreviewHint}>
            {showLiveTranscript
              ? `듣는 중: ${liveTranscript}`
              : "탭해서 대화를 시작해요."}
          </div>
        ) : (
          <div style={styles.chatPreviewList}>
            {previewMessages.map((message) => (
              <div key={message.id} style={styles.chatPreviewLine}>
                <span style={styles.chatPreviewRole}>
                  {message.role === "user" ? "나" : "쑥쑥이"}
                </span>
                <span style={styles.chatPreviewText}>{message.text}</span>
              </div>
            ))}
            {showLiveTranscript && (
              <div style={styles.chatPreviewLine}>
                <span style={styles.chatPreviewRole}>나</span>
                <span style={styles.chatPreviewLive}>{liveTranscript}</span>
              </div>
            )}
          </div>
        )}
      </button>

      <div style={styles.statusRow}>
        <span style={styles.statusPill}>{statusText}</span>
      </div>

      <div style={styles.micControlArea}>
        <div style={styles.rippleContainer}>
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

          <div
            style={{
              ...styles.rippleOuter,
              transform: `scale(${rippleOuterScale})`,
            }}
          >
            <div
              style={{
                ...styles.rippleInner,
                transform: `scale(${rippleInnerScale})`,
              }}
            >
              <button
                style={{
                  ...styles.micButton,
                  ...(isRecording ? styles.micButtonActive : {}),
                  transform: `scale(${micScale})`,
                  boxShadow: micShadow,
                }}
                onClick={toggleRecording}
              >
                <motion.div
                  animate={{ scale: isRecording ? 1 + inputLevel * 0.2 : 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 180,
                    damping: 14,
                  }}
                >
                  <Mic size={40} color="#FFFFFF" />
                </motion.div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {isChatExpanded && (
        <div
          style={styles.chatOverlay}
          onClick={() => setIsChatExpanded(false)}
        >
          <div
            style={styles.chatPanel}
            onClick={(event) => event.stopPropagation()}
          >
            <div style={styles.chatPanelHeader}>
              <span style={styles.chatPanelTitle}>대화 기록</span>
              <button
                type="button"
                style={styles.chatPanelClose}
                onClick={() => setIsChatExpanded(false)}
              >
                닫기
              </button>
            </div>
            <div style={styles.chatList}>
              {chatMessages.length === 0 ? (
                <div style={styles.chatEmpty}>아직 대화가 없어요.</div>
              ) : (
                chatMessages.map((message) => (
                  <div
                    key={message.id}
                    style={{
                      ...styles.chatItem,
                      ...(message.role === "user"
                        ? styles.chatItemUser
                        : styles.chatItemBot),
                    }}
                  >
                    <div style={styles.chatItemRole}>
                      {message.role === "user" ? "나" : "쑥쑥이"}
                    </div>
                    <div style={styles.chatItemText}>{message.text}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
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
    padding: "60px 20px 20px 20px",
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
    zIndex: 10,
  },
  title: {
    fontSize: "36px",
    fontWeight: "bold",
    color: "#A5B68D",
    marginTop: "5px",
    marginBottom: "5px",
    fontFamily: "NanumBarunGothic",
    flexShrink: 0,
  },
  imageContainer: {
    position: "relative" as const,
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
    maxHeight: "100%",
    objectFit: "contain" as const,
  },
  chatPreview: {
    width: "100%",
    border: "1px solid #DCE6DB",
    background:
      "linear-gradient(135deg, rgba(247, 249, 246, 0.95) 0%, rgba(232, 240, 228, 0.95) 100%)",
    borderRadius: "18px",
    padding: "14px 16px",
    textAlign: "left" as const,
    cursor: "pointer",
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
    marginTop: "6px",
    marginBottom: "8px",
    boxShadow: "0 8px 18px rgba(135, 189, 148, 0.15)",
    borderTop: "1px solid rgba(255,255,255,0.7)",
    borderLeft: "1px solid rgba(255,255,255,0.7)",
  },
  chatPreviewHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
  },
  chatPreviewTitle: {
    fontSize: "14px",
    fontWeight: 700,
    color: "#4A5A4A",
  },
  chatPreviewBadge: {
    fontSize: "11px",
    fontWeight: 700,
    color: "#5A6A5E",
    backgroundColor: "#E8EEE7",
    padding: "4px 10px",
    borderRadius: "999px",
  },
  chatPreviewList: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "4px",
  },
  chatPreviewLine: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    color: "#4A5A4A",
  },
  chatPreviewRole: {
    fontWeight: 700,
    color: "#8A9A8C",
    flexShrink: 0,
  },
  chatPreviewText: {
    overflow: "hidden",
    whiteSpace: "nowrap" as const,
    textOverflow: "ellipsis",
    flex: 1,
  },
  chatPreviewHint: {
    fontSize: "12px",
    color: "#708173",
    fontWeight: 600,
  },
  chatPreviewLive: {
    fontSize: "12px",
    color: "#3C6E50",
    fontStyle: "italic",
    overflow: "hidden",
    whiteSpace: "nowrap" as const,
    textOverflow: "ellipsis",
    flex: 1,
  },
  statusRow: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: "6px",
  },
  statusPill: {
    fontSize: "12px",
    color: "#6C7A6F",
    backgroundColor: "#EEF3EE",
    padding: "6px 12px",
    borderRadius: "999px",
    border: "1px solid #DDE6DD",
  },
  micControlArea: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: "10px",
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
    backgroundColor: "rgba(135, 189, 148, 0.1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  rippleInner: {
    width: "130px",
    height: "130px",
    borderRadius: "50%",
    backgroundColor: "rgba(135, 189, 148, 0.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  micButton: {
    width: "100px",
    height: "100px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle at 30% 20%, #D8F0D2 0%, #98C79C 45%, #6FAE78 100%)",
    border: "1px solid rgba(255, 255, 255, 0.7)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 12px 24px rgba(88, 160, 110, 0.25)",
    transition: "transform 0.2s ease, box-shadow 0.2s ease",
  },
  micButtonActive: {
    background:
      "radial-gradient(circle at 30% 20%, #C6F5BE 0%, #7DCB7B 50%, #4FAE66 100%)",
  },
  chatOverlay: {
    position: "fixed" as const,
    inset: 0,
    backgroundColor: "rgba(0,0,0,0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    zIndex: 999,
  },
  chatPanel: {
    width: "100%",
    maxWidth: "420px",
    backgroundColor: "#FFFFFF",
    borderRadius: "20px",
    padding: "16px",
    boxShadow: "0 12px 30px rgba(0,0,0,0.2)",
    display: "flex",
    flexDirection: "column" as const,
    maxHeight: "80vh",
  },
  chatPanelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  chatPanelTitle: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#4A5A4A",
  },
  chatPanelClose: {
    border: "none",
    background: "#E8EEE7",
    color: "#4A5A4A",
    borderRadius: "999px",
    padding: "6px 12px",
    cursor: "pointer",
    fontWeight: 600,
  },
  chatList: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "10px",
    overflowY: "auto" as const,
    paddingRight: "4px",
  },
  chatItem: {
    borderRadius: "14px",
    padding: "10px 12px",
    display: "flex",
    flexDirection: "column" as const,
    gap: "4px",
  },
  chatItemUser: {
    alignSelf: "flex-end" as const,
    backgroundColor: "#E7F0E2",
  },
  chatItemBot: {
    alignSelf: "flex-start" as const,
    backgroundColor: "#F1F4F0",
  },
  chatItemRole: {
    fontSize: "12px",
    fontWeight: 700,
    color: "#7C8B7E",
  },
  chatItemText: {
    fontSize: "14px",
    color: "#2F3B2F",
    lineHeight: "1.4",
  },
  chatEmpty: {
    fontSize: "14px",
    color: "#9AA79C",
    textAlign: "center" as const,
    padding: "20px 0",
  },
};

export default ParentChatPage;
