import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ChatParallaxScene from "./ChatParallaxScene";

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
const USE_PIPELINE = import.meta.env.VITE_AI_PIPELINE === "1";
const DEBUG_PIPELINE = import.meta.env.VITE_AI_DEBUG === "1";
const IS_PROD = import.meta.env.MODE === "production";
const isLocalHostName = () => {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1";
};
const FALLBACK_AI_BASE = IS_PROD && !isLocalHostName() ? "/ai" : "";
const FALLBACK_WS_PIPELINE = "/ai/pipeline";
const FALLBACK_WS_SOCKET = "/ai/ws";
const isLocalBase = (value?: string) =>
  !!value && /(localhost|127\.0\.0\.1)/i.test(value);
const normalizeBase = (value?: string) => {
  if (!value) return "";
  if (IS_PROD && isLocalBase(value)) return "";
  return value.replace(/\/$/, "");
};
const HTTP_BASE = normalizeBase(ENV_HTTP_BASE) || FALLBACK_AI_BASE;
const WS_BASE = normalizeBase(ENV_WS_BASE) || FALLBACK_AI_BASE;

const buildHttpUrl = (path: string) => {
  if (HTTP_BASE === "/ai") return `/ai${path}`;
  return HTTP_BASE ? `${HTTP_BASE}${path}` : path;
};

const appendWsPath = (base: string, path: string) => {
  if (base.endsWith(path)) return base;
  if (base.endsWith("/ws") || base.endsWith("/pipeline")) {
    return base.replace(/\/(ws|pipeline)$/, path);
  }
  return `${base}${path}`;
};

const buildWsUrl = (path: string) => {
  const safePath = path.startsWith("/") ? path : `/${path}`;
  if (WS_BASE) {
    if (WS_BASE === "/ai") {
      const wsOrigin = window.location.origin.replace(/^http/, "ws");
      const prodPath =
        safePath === "/pipeline" ? FALLBACK_WS_PIPELINE : FALLBACK_WS_SOCKET;
      return `${wsOrigin}${prodPath}`;
    }
    return appendWsPath(WS_BASE, safePath);
  }
  if (HTTP_BASE) {
    const wsBase = HTTP_BASE.replace(/^http/, "ws");
    return appendWsPath(wsBase, safePath);
  }
  const origin = window.location.origin.replace(/^http/, "ws");
  return `${origin}${safePath}`;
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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [parallaxReady, setParallaxReady] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [inputLevel, setInputLevel] = useState(0);
  const inputLevelRef = useRef(0);
  const meterRafRef = useRef<number | null>(null);
  const isRecordingRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const serverReadyRef = useRef(false);
  const isStartingRef = useRef(false);
  const shouldStopRef = useRef(false);
  const ttsQueueRef = useRef<string[]>([]);
  const ttsBusyRef = useRef(false);
  const audioQueueRef = useRef<ArrayBuffer[]>([]);
  const audioBusyRef = useRef(false);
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

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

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

  const resetSession = useCallback(() => {
    seenSegmentsRef.current.clear();
    lastFinalTextRef.current = "";
    ttsQueueRef.current = [];
    audioQueueRef.current = [];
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

  const playAudioBytes = useCallback(async (audioData: ArrayBuffer) => {
    if (!audioData || shouldStopRef.current) return;
    audioQueueRef.current.push(audioData);
    if (audioBusyRef.current) return;
    audioBusyRef.current = true;
    ttsSpeakingRef.current = true;
    setIsSpeaking(true);
    try {
      while (audioQueueRef.current.length) {
        if (shouldStopRef.current) {
          audioQueueRef.current = [];
          break;
        }
        const nextData = audioQueueRef.current.shift();
        if (!nextData) continue;
        try {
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
            nextData.slice(0),
          );
          const sourceNode = playbackContextRef.current.createBufferSource();
          sourceNode.buffer = audioBuffer;
          sourceNode.connect(playbackContextRef.current.destination);
          await new Promise<void>((resolve) => {
            sourceNode.onended = () => resolve();
            sourceNode.start();
          });
        } catch (err) {
          console.error("[TTS play error]", err);
        }
      }
    } finally {
      audioBusyRef.current = false;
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
      vad_parameters: {
        min_silence_duration_ms: 1000,
      },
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
      if (payload instanceof ArrayBuffer) {
        if (USE_PIPELINE) {
          if (DEBUG_PIPELINE) console.info("[PIPELINE audio]", payload.byteLength);
          void playAudioBytes(payload);
          return;
        }
      }
      if (payload instanceof Blob) {
        if (USE_PIPELINE) {
          if (DEBUG_PIPELINE) console.info("[PIPELINE audio blob]", payload.size);
          payload.arrayBuffer().then((buffer) => playAudioBytes(buffer));
        }
        return;
      }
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

      const data = payload as WhisperMessage & {
        type?: string;
        text?: string;
      };
      if (data.type === "stt_status" && data.message === "SERVER_READY") {
        if (DEBUG_PIPELINE) console.info("[PIPELINE ready]");
        serverReadyRef.current = true;
      }
      if (data.type === "stt_final" && data.text) {
        if (!USE_PIPELINE) return;
        if (DEBUG_PIPELINE) console.info("[PIPELINE stt_final]", data.text);
        console.info("[STT]", data.text);
        return;
      }
      if (data.type === "llm_sentence" && data.text) {
        if (DEBUG_PIPELINE) console.info("[PIPELINE llm_sentence]", data.text);
        return;
      }
      if (data.type === "tts_error") {
        console.error("[TTS error]", data);
        return;
      }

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
              if (!USE_PIPELINE) {
                enqueueLlm(segment.text);
              }
            }
          }
        }
      }
    },
    [enqueueLlm, playAudioBytes],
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
      if (
        !ws ||
        ws.readyState !== WebSocket.OPEN ||
        (!serverReadyRef.current && !USE_PIPELINE)
      ) {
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
      inputLevelRef.current =
        inputLevelRef.current * 0.75 + normalized * 0.25;
      const downsampled = downsampleBuffer(
        input,
        inputSampleRate,
        OUTPUT_SAMPLE_RATE,
      );
      ws.send(downsampled.buffer);
    };
    startMeter();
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
    stopMeter();
  }, []);

  const stopPipeline = useCallback(() => {
    shouldStopRef.current = true;
    serverReadyRef.current = false;
    audioQueueRef.current = [];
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

    const wsUrl = buildWsUrl(USE_PIPELINE ? "/pipeline" : "/ws");
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;
    ws.binaryType = "arraybuffer";

    ws.onopen = async () => {
      isStartingRef.current = false;
      try {
        if (DEBUG_PIPELINE) console.info("[PIPELINE ws open]", wsUrl);
        ws.send(JSON.stringify(buildOptions()));
        if (USE_PIPELINE) {
          serverReadyRef.current = true;
        }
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
    setHasStarted(true);
    setIsRecording(true);
    startPipeline().catch((err) => {
      console.error("[Start error]", err);
      setIsRecording(false);
    });
  };

  return (
    <div style={styles.container}>
      <svg style={styles.liquidSvg} aria-hidden>
        <filter
          id="glass-distortion"
          x="-30%"
          y="-30%"
          width="160%"
          height="160%"
          filterUnits="objectBoundingBox"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.018"
            numOctaves="1"
            seed="2"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="1.2" result="softNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="softNoise"
            scale="12"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      <div
        style={{
          ...styles.parallaxWrap,
          opacity: parallaxReady ? 1 : 0,
        }}
        aria-hidden
      >
        <ChatParallaxScene
          isSpeaking={isSpeaking}
          onReady={() => setParallaxReady(true)}
        />
      </div>
      {!parallaxReady && (
        <div style={styles.loadingOverlay} aria-live="polite">
          <div style={styles.loadingDots}>
            {[0, 1, 2].map((index) => (
              <motion.span
                key={index}
                style={styles.loadingDot}
                animate={{ y: [0, -6, 0], opacity: [0.3, 1, 0.3] }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: index * 0.15,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>
        </div>
      )}

      <div style={styles.content}>
        {/* 뒤로가기 버튼 */}
        <button
          style={styles.backButton}
          onClick={() => navigate("/main/children")}
        >
          <span style={styles.backButtonDistort} aria-hidden />
          <span style={styles.backButtonTint} aria-hidden />
          <span style={styles.backButtonShine} aria-hidden />
          <span style={styles.backButtonIcon}>
            <ArrowLeft size={26} color="#FFFFFF" strokeWidth={3} />
          </span>
        </button>

          {/* 캐릭터 이미지 */}
          <div style={styles.imageContainer}>
            <button
              type="button"
              style={styles.characterHitArea}
              onClick={toggleRecording}
              aria-label="쑥쑥이와 대화 시작"
            >
              <span style={styles.characterHitGlow} />
            </button>
            {parallaxReady && !hasStarted && (
              <div style={styles.greetingBubble}>
                <span style={styles.greetingDistort} aria-hidden />
                <span style={styles.greetingGlass} aria-hidden />
                <span style={styles.greetingShine} aria-hidden />
                <div style={styles.greetingTitle}>쑥쑥이</div>
                <div style={styles.greetingText}>
                  안녕! 대화가 필요하면 아래 내 모습을 눌러줘.
                </div>
              </div>
            )}
          </div>

        {isRecording && (
          <div style={styles.voicePanel}>
            <span style={styles.voicePanelDistort} aria-hidden />
            <span style={styles.voicePanelHighlight} aria-hidden />
            <div style={styles.voicePanelContent}>
              <div style={styles.voicePulseWrap}>
                <div
                  style={{
                    ...styles.voicePulse,
                    transform: `scale(${1 + inputLevel * 0.7})`,
                  }}
                />
                <div style={styles.voicePulseCore} />
              </div>
              <div style={styles.voicePanelText}>듣는 중...</div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#1A1122",
    height: "100vh",
    width: "100%",
    maxWidth: "450px",
    margin: "0 auto",
    position: "relative" as const,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    padding: "0",
    boxSizing: "border-box" as const,
    overflow: "hidden",
  },
  parallaxWrap: {
    position: "absolute" as const,
    inset: 0,
    zIndex: 1,
    pointerEvents: "none" as const,
    transition: "opacity 0.6s ease",
  },
  loadingOverlay: {
    position: "absolute" as const,
    inset: 0,
    zIndex: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "radial-gradient(circle at 50% 20%, rgba(40, 30, 50, 0.7), rgba(10, 8, 14, 0.95))",
    color: "#F7F2EA",
    textAlign: "center" as const,
    pointerEvents: "none" as const,
  },
  loadingDots: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
  },
  loadingDot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    backgroundColor: "rgba(247, 242, 234, 0.9)",
  },
  content: {
    position: "relative" as const,
    zIndex: 2,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    width: "100%",
    height: "100%",
    padding: "60px 20px 20px 20px",
    boxSizing: "border-box" as const,
  },
  backButton: {
    position: "absolute" as const,
    top: "30px",
    left: "20px",
    width: "54px",
    height: "54px",
    borderRadius: "50%",
    background: "rgba(255,255,255,0.08)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid rgba(255,255,255,0.35)",
    cursor: "pointer",
    boxShadow:
      "0 8px 22px rgba(0,0,0,0.28), inset 1px 1px 4px rgba(255,255,255,0.45), inset -2px -2px 5px rgba(0,0,0,0.2)",
    zIndex: 10,
    overflow: "hidden",
    isolation: "isolate" as const,
    backdropFilter: "blur(12px) saturate(1.5)",
    WebkitBackdropFilter: "blur(12px) saturate(1.5)",
  },
  backButtonDistort: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "50%",
    filter: "url(#glass-distortion)",
    opacity: 0.9,
    pointerEvents: "none" as const,
  },
  backButtonTint: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "50%",
    background:
      "linear-gradient(145deg, rgba(255,255,255,0.24), rgba(255,255,255,0.06) 70%)",
    pointerEvents: "none" as const,
  },
  backButtonShine: {
    position: "absolute" as const,
    top: "-35%",
    left: "-15%",
    width: "80%",
    height: "80%",
    borderRadius: "50%",
    background:
      "radial-gradient(circle at 35% 35%, rgba(255,255,255,0.68), rgba(255,255,255,0) 72%)",
    pointerEvents: "none" as const,
  },
  backButtonIcon: {
    position: "relative" as const,
    zIndex: 2,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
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
  characterHitArea: {
    position: "absolute" as const,
    top: "50%",
    left: "46%",
    width: "220px",
    height: "240px",
    transform: "translate(-50%, -50%)",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    pointerEvents: "auto" as const,
  },
  characterHitGlow: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "42%",
    background:
      "radial-gradient(circle at 45% 40%, rgba(255,255,255,0.25), rgba(255,255,255,0) 60%)",
    opacity: 0.12,
  },
  voicePanel: {
    position: "absolute" as const,
    bottom: "140px",
    left: "50%",
    transform: "translateX(-50%)",
    width: "320px",
    maxWidth: "86vw",
    padding: "14px 18px",
    borderRadius: "26px",
    background: "rgba(255,255,255,0.18)",
    backdropFilter: "blur(14px) saturate(1.8)",
    border: "1px solid rgba(255,255,255,0.3)",
    boxShadow:
      "0 16px 34px rgba(0,0,0,0.26), inset 2px 2px 6px rgba(255,255,255,0.5), inset -2px -2px 6px rgba(0,0,0,0.1)",
    overflow: "hidden",
    isolation: "isolate" as const,
    zIndex: 6,
  },
  voicePanelDistort: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "26px",
    backdropFilter: "blur(8px) saturate(1.4)",
    filter: "url(#glass-distortion)",
    opacity: 0.85,
    pointerEvents: "none" as const,
  },
  voicePanelHighlight: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "26px",
    background:
      "linear-gradient(155deg, rgba(255,255,255,0.8), rgba(255,255,255,0) 60%)",
    opacity: 0.3,
    pointerEvents: "none" as const,
  },
  voicePanelContent: {
    position: "relative" as const,
    zIndex: 2,
    display: "flex",
    alignItems: "center",
    gap: "14px",
    color: "#0A0A0A",
  },
  voicePulseWrap: {
    position: "relative" as const,
    width: "34px",
    height: "34px",
  },
  voicePulse: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(47, 184, 120, 0.55), rgba(47, 184, 120, 0))",
    boxShadow: "0 0 20px rgba(47, 184, 120, 0.5)",
    transition: "transform 0.08s ease-out",
  },
  voicePulseCore: {
    position: "absolute" as const,
    top: "50%",
    left: "50%",
    width: "14px",
    height: "14px",
    borderRadius: "50%",
    transform: "translate(-50%, -50%)",
    background: "rgba(12, 18, 12, 0.85)",
    boxShadow: "0 0 6px rgba(0,0,0,0.35)",
  },
  voicePanelText: {
    fontSize: "14px",
    fontWeight: 700,
    color: "#FFFFFF",
    textShadow: "0 1px 2px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.4)",
    fontFamily: "NanumSquareB, NanumBarunGothic, sans-serif",
  },
  liquidSvg: {
    position: "absolute" as const,
    width: 0,
    height: 0,
  },
  greetingBubble: {
    position: "absolute" as const,
    top: "18%",
    left: "50%",
    transform: "translateX(-50%)",
    width: "340px",
    maxWidth: "88vw",
    padding: "16px 20px",
    borderRadius: "26px",
    background: "rgba(255,255,255,0.12)",
    boxShadow:
      "0 16px 36px rgba(0,0,0,0.3), inset 1px 1px 5px rgba(255,255,255,0.45), inset -2px -2px 5px rgba(0,0,0,0.2)",
    color: "#2F3B2F",
    fontSize: "13px",
    lineHeight: "1.4",
    textAlign: "left" as const,
    zIndex: 5,
    backdropFilter: "blur(18px) saturate(1.7)",
    WebkitBackdropFilter: "blur(18px) saturate(1.7)",
    border: "1px solid rgba(255,255,255,0.3)",
    pointerEvents: "none" as const,
    overflow: "hidden",
    isolation: "isolate" as const,
  },
  greetingDistort: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "26px",
    filter: "url(#glass-distortion)",
    opacity: 0.9,
    pointerEvents: "none" as const,
  },
  greetingGlass: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "26px",
    background:
      "linear-gradient(150deg, rgba(255,255,255,0.34), rgba(255,255,255,0.08) 56%, rgba(255,255,255,0) 78%)",
    opacity: 1,
    pointerEvents: "none" as const,
  },
  greetingShine: {
    position: "absolute" as const,
    top: "-40%",
    left: "-20%",
    width: "80%",
    height: "120%",
    background:
      "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.7), rgba(255,255,255,0) 65%)",
    opacity: 0.3,
    pointerEvents: "none" as const,
  },
  greetingTitle: {
    fontSize: "12px",
    fontWeight: 700,
    color: "#FFFFFF",
    marginBottom: "4px",
    textShadow: "0 1px 2px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.4)",
    fontFamily:
      "NanumSquareEB, NanumSquareB, NanumBarunGothic, sans-serif",
    letterSpacing: "-0.2px",
  },
  greetingText: {
    fontSize: "13px",
    fontWeight: 600,
    color: "#FFFFFF",
    textShadow: "0 1px 2px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.45)",
    fontFamily:
      "NanumSquareB, NanumBarunGothic, sans-serif",
    letterSpacing: "-0.2px",
  },
  greetingTail: {
    position: "absolute" as const,
    bottom: "-7px",
    left: "50%",
    width: "16px",
    height: "16px",
    background: "rgba(255,255,255,0.12)",
    transform: "translateX(-50%) rotate(45deg)",
    borderRadius: "2px",
    boxShadow: "0 10px 20px rgba(0, 0, 0, 0.18)",
    borderLeft: "1px solid rgba(255,255,255,0.35)",
    borderTop: "1px solid rgba(255,255,255,0.35)",
  },
};

export default ChildrenChatPage;
