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
const DEDUPE_WINDOW_MS = 7000;
const DEDUPE_CACHE_LIMIT = 60;
const SENTENCE_MIN_CHARS = 6;
const SENTENCE_MAX_CHARS = 80;
const STREAM_FIRST_CHUNK_TIMEOUT_MS = 5000;
const STT_REPEAT_BLOCK_MS = 3000;
const DEMO_SCENARIO = import.meta.env.VITE_CHAT_DEMO_SCENARIO === "1";
const SCRIPTED_SCENARIO_MODE =
  (import.meta.env.VITE_CHAT_FORCE_SCRIPT ?? "1") === "1" || DEMO_SCENARIO;
const THINKING_PLACEHOLDER_TEXT = "...";
const SCRIPTED_THINKING_DELAY_MS = 450;
const SCRIPTED_BOT_DELAY_MS = 1700;
const PARENT_DEMO_TURNS = [
  {
    user: "다음 달에 성민이가 초등학교에 가는데 걱정이 많아",
    bot: "그만큼 아이에게 신경 쓰고 계시다는 뜻이니 좋은 징조예요.\n어떤 부분이 가장 걱정되시나요?",
  },
  {
    user: "성민이가 내성적이라서 친구들이랑 잘 지낼지 걱정돼",
    bot: "그 걱정은 아주 자연스러워요\n내성적인 아이도 자기 속도로 친구를 만들 수 있으니까 걱정하지 않으셔도 돼요.\n또 다른 고민은 없으신가요?",
  },
  {
    user: "요즘 생활비가 빠듯해서 그것도 걱정이네",
    bot: "자녀가 초등학교에 입학한다면 입학 축하금을 지원받을 수 있습니다.\n또 도움 드릴건 없으신가요?",
  },
] as const;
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

const resolveWsBase = (value: string) => {
  const originWs = window.location.origin.replace(/^http/, "ws");
  if (/^wss?:\/\//i.test(value)) return value;
  if (/^https?:\/\//i.test(value)) return value.replace(/^http/, "ws");
  if (value.startsWith("/")) return `${originWs}${value}`;
  return `${originWs}/${value.replace(/^\/+/, "")}`;
};

const buildWsUrl = (path: string) => {
  const safePath = path.startsWith("/") ? path : `/${path}`;
  const safeAiPath = safePath.startsWith("/ai/") ? safePath : `/ai${safePath}`;
  const appendByBase = (base: string) => {
    const baseHasAi = /\/ai(?:\/(?:ws|pipeline))?$/i.test(base);
    return appendWsPath(base, baseHasAi ? safePath : safeAiPath);
  };
  if (WS_BASE) {
    return appendByBase(resolveWsBase(WS_BASE));
  }
  if (HTTP_BASE) {
    const wsBase = HTTP_BASE.replace(/^http/, "ws");
    return appendByBase(wsBase);
  }
  const origin = window.location.origin.replace(/^http/, "ws");
  return `${origin}${safeAiPath}`;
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

const ParentChatPage = () => {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);

  const isRecordingRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const serverReadyRef = useRef(false);
  const isStartingRef = useRef(false);
  const shouldStopRef = useRef(false);
  const ttsQueueRef = useRef<string[]>([]);
  const audioQueueRef = useRef<ArrayBuffer[]>([]);
  const ttsBusyRef = useRef(false);
  const audioBusyRef = useRef(false);
  const ttsSpeakingRef = useRef(false);
  const llmQueueRef = useRef<string[]>([]);
  const llmBusyRef = useRef(false);
  const llmQueuedRef = useRef<Set<string>>(new Set());
  const recentTextRef = useRef<Map<string, number>>(new Map());
  const seenSegmentsRef = useRef<Set<string>>(new Set());
  const lastFinalTextRef = useRef("");
  const lastAcceptedSttRef = useRef("");
  const lastAcceptedSttAtRef = useRef(0);
  const demoBotTimerRef = useRef<number | null>(null);
  const scenarioTurnRef = useRef(0);
  const playbackContextRef = useRef<AudioContext | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const zeroGainRef = useRef<GainNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [statusText, setStatusText] = useState(PHASE_LABELS.idle);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [inputLevel, setInputLevel] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const inputLevelRef = useRef(0);
  const meterRafRef = useRef<number | null>(null);
  const [parallaxReady, setParallaxReady] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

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

  const setMicCaptureEnabled = useCallback((enabled: boolean) => {
    if (!mediaStreamRef.current) return;
    mediaStreamRef.current.getAudioTracks().forEach((track) => {
      track.enabled = enabled;
    });
    if (!enabled) {
      inputLevelRef.current = 0;
    }
  }, []);

  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  useEffect(() => {
    if (chatMessages.length > 0) {
      setHasStarted(true);
    }
  }, [chatMessages.length]);


  const resetSession = useCallback(() => {
    if (demoBotTimerRef.current !== null) {
      window.clearTimeout(demoBotTimerRef.current);
      demoBotTimerRef.current = null;
    }
    seenSegmentsRef.current.clear();
    lastFinalTextRef.current = "";
    lastAcceptedSttRef.current = "";
    lastAcceptedSttAtRef.current = 0;
    scenarioTurnRef.current = 0;
    ttsQueueRef.current = [];
    audioQueueRef.current = [];
    llmQueueRef.current = [];
    llmQueuedRef.current.clear();
    recentTextRef.current.clear();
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
      setMicCaptureEnabled(false);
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
        if (!shouldStopRef.current && isRecordingRef.current) {
          setMicCaptureEnabled(true);
        }
        if (!shouldStopRef.current) {
          setPhaseStatus(isRecordingRef.current ? "listening" : "idle");
        }
      }
    },
    [setMicCaptureEnabled, setPhaseStatus],
  );

  const playAudioBytes = useCallback(
    async (audioData: ArrayBuffer) => {
      if (!audioData || shouldStopRef.current) return;
      audioQueueRef.current.push(audioData);
      if (audioBusyRef.current) return;
      audioBusyRef.current = true;
      ttsSpeakingRef.current = true;
      setMicCaptureEnabled(false);
      try {
        while (audioQueueRef.current.length) {
          if (shouldStopRef.current) {
            audioQueueRef.current = [];
            break;
          }
          const nextData = audioQueueRef.current.shift();
          if (!nextData) continue;
          try {
            setPhaseStatus("speaking");
            setLiveTranscript("");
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
        if (!shouldStopRef.current && isRecordingRef.current) {
          setMicCaptureEnabled(true);
        }
        if (!shouldStopRef.current) {
          setPhaseStatus(isRecordingRef.current ? "listening" : "idle");
        }
      }
    },
    [setMicCaptureEnabled, setPhaseStatus],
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
          const botId = addChatMessageAllowEmpty("bot", THINKING_PLACEHOLDER_TEXT);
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
            updateChatMessage(botId, THINKING_PLACEHOLDER_TEXT);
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

  const consumeDemoTurn = useCallback(() => {
    const index = Math.min(scenarioTurnRef.current, PARENT_DEMO_TURNS.length - 1);
    const turn = PARENT_DEMO_TURNS[index];
    if (scenarioTurnRef.current < PARENT_DEMO_TURNS.length - 1) {
      scenarioTurnRef.current += 1;
    }
    return turn;
  }, []);

  const runScriptedTurn = useCallback(() => {
    const turn = consumeDemoTurn();
    addChatMessage("user", turn.user);
    setPhaseStatus("thinking");
    let thinkingId: string | null = null;
    const thinkingTimerId = window.setTimeout(() => {
      if (shouldStopRef.current) return;
      thinkingId = addChatMessage("bot", THINKING_PLACEHOLDER_TEXT);
    }, SCRIPTED_THINKING_DELAY_MS);
    if (demoBotTimerRef.current !== null) {
      window.clearTimeout(demoBotTimerRef.current);
    }
    demoBotTimerRef.current = window.setTimeout(() => {
      demoBotTimerRef.current = null;
      window.clearTimeout(thinkingTimerId);
      if (shouldStopRef.current) return;
      if (thinkingId) {
        updateChatMessage(thinkingId, turn.bot);
      } else {
        addChatMessage("bot", turn.bot);
      }
      setPhaseStatus("speaking");
      void playTts(turn.bot);
    }, SCRIPTED_BOT_DELAY_MS);
  }, [addChatMessage, consumeDemoTurn, playTts, setPhaseStatus, updateChatMessage]);

  const handleFinalTranscript = useCallback(
    (rawText: string) => {
      if (ttsSpeakingRef.current) return;
      const cleaned = normalizeText(rawText);
      if (!cleaned) return;
      const now = Date.now();
      if (
        cleaned === lastAcceptedSttRef.current &&
        now - lastAcceptedSttAtRef.current < STT_REPEAT_BLOCK_MS
      ) {
        return;
      }
      if (isRecentDuplicate(`stt:${cleaned}`)) return;
      lastAcceptedSttRef.current = cleaned;
      lastAcceptedSttAtRef.current = now;
      setLiveTranscript("");

      if (SCRIPTED_SCENARIO_MODE) {
        runScriptedTurn();
        return;
      }

      addChatMessage("user", rawText);
      if (!ttsSpeakingRef.current) {
        setPhaseStatus("thinking");
      }
      if (!USE_PIPELINE) {
        enqueueLlm(rawText);
      }
    },
    [
      addChatMessage,
      enqueueLlm,
      isRecentDuplicate,
      runScriptedTurn,
      setPhaseStatus,
    ],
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
        min_silence_duration_ms: 400,
      },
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
      if (payload instanceof ArrayBuffer) {
        if (USE_PIPELINE) {
          if (SCRIPTED_SCENARIO_MODE) return;
          if (DEBUG_PIPELINE) console.info("[PIPELINE audio]", payload.byteLength);
          void playAudioBytes(payload);
          return;
        }
      }
      if (payload instanceof Blob) {
        if (USE_PIPELINE) {
          if (SCRIPTED_SCENARIO_MODE) return;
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
        status?: number;
      };

      if (data.type === "stt_status" && data.message === "SERVER_READY") {
        if (DEBUG_PIPELINE) console.info("[PIPELINE ready]");
        serverReadyRef.current = true;
        setPhaseStatus("listening");
      }
      if (data.type === "stt_final" && data.text) {
        if (DEBUG_PIPELINE) console.info("[PIPELINE stt_final]", data.text);
        handleFinalTranscript(data.text);
        return;
      }
      if (data.type === "llm_sentence" && data.text) {
        if (SCRIPTED_SCENARIO_MODE) return;
        if (DEBUG_PIPELINE) console.info("[PIPELINE llm_sentence]", data.text);
        addChatMessage("bot", data.text);
        if (!ttsSpeakingRef.current) {
          setPhaseStatus("speaking");
        }
        return;
      }
      if (data.type === "tts_error") {
        console.error("[TTS error]", data);
        return;
      }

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
            continue;
          }

          const key = `${segment.start}-${segment.end}-${segment.text}-${segment.completed}`;
          if (!seenSegmentsRef.current.has(key)) {
            seenSegmentsRef.current.add(key);
            console.info("[STT]", segment.text);
            handleFinalTranscript(segment.text);
          }
        }
      }
    },
    [handleFinalTranscript, playAudioBytes, setPhaseStatus],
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
    if (demoBotTimerRef.current !== null) {
      window.clearTimeout(demoBotTimerRef.current);
      demoBotTimerRef.current = null;
    }
    serverReadyRef.current = false;
    ttsQueueRef.current = [];
    audioQueueRef.current = [];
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
    const existingWs = wsRef.current;
    if (
      existingWs &&
      (existingWs.readyState === WebSocket.OPEN ||
        existingWs.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }
    if (existingWs) {
      wsRef.current = null;
    }
    if (isStartingRef.current) return;
    shouldStopRef.current = false;
    isStartingRef.current = true;
    serverReadyRef.current = false;
    setPhaseStatus("connecting");
    resetSession();

    const wsUrl = buildWsUrl(USE_PIPELINE ? "/pipeline" : "/ws");
    console.info("[chat] opening ws", wsUrl);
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
        setPhaseStatus("error");
        if (isRecordingRef.current) {
          setIsRecording(false);
        }
      }
    };

    ws.onmessage = handleMessage;
    ws.onerror = (event) => {
      console.error("[WS error]", event);
      wsRef.current = null;
      isStartingRef.current = false;
      stopPipeline();
      setPhaseStatus("error");
      if (isRecordingRef.current) {
        setIsRecording(false);
      }
    };
    ws.onclose = () => {
      wsRef.current = null;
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
    console.info("[chat] character tapped", {
      recording: isRecordingRef.current,
    });
    if (isRecordingRef.current) {
      stopPipeline();
      setIsRecording(false);
      setPhaseStatus("idle");
      return;
    }
    setHasStarted(true);
    setIsRecording(true);
    startPipeline().catch((err) => {
      console.error("[Start error]", err);
      setPhaseStatus("error");
      setIsRecording(false);
    });
  };

  const showGreetingBubble = parallaxReady && !hasStarted;
  const previewMessages = chatMessages.slice(-3);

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
            scale="5"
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
          isSpeaking={phase === "speaking"}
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
        <button
          style={styles.backButton}
          onClick={() => navigate("/main/parent")}
        >
          <span style={styles.backButtonDistort} aria-hidden />
          <span style={styles.backButtonTint} aria-hidden />
          <span style={styles.backButtonShine} aria-hidden />
          <span style={styles.backButtonIcon}>
            <ArrowLeft size={26} color="#FFFFFF" strokeWidth={3} />
          </span>
        </button>

        <div style={styles.imageContainer}>
          <button
            type="button"
            style={styles.characterHitArea}
            onClick={toggleRecording}
            aria-label="쑥쑥이와 대화 시작"
          >
            <span style={styles.characterHitGlow} />
          </button>
          {showGreetingBubble && (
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
        {hasStarted && (
          <button
            type="button"
            style={styles.chatPreview}
            onClick={() => setIsChatOpen(true)}
            aria-label="대화 기록 열기"
          >
            <span style={styles.chatPreviewDistort} aria-hidden />
            <span style={styles.chatPreviewTint} aria-hidden />
            <span style={styles.chatPreviewShine} aria-hidden />
            <div style={styles.chatPreviewHeader}>
              <div style={styles.chatPreviewHeaderLeft}>
                <div style={styles.chatPreviewAvatar}>쑥</div>
                <div style={styles.chatPreviewIdentity}>
                  <span style={styles.chatPreviewTitle}>쑥쑥이 채팅</span>
                  <span style={styles.chatPreviewSubTitle}>
                    {isRecording ? "실시간 대화 중" : "탭해서 대화 열기"}
                  </span>
                </div>
              </div>
              <span style={styles.chatPreviewBadge}>전체 보기</span>
            </div>
            {previewMessages.length > 0 ? (
              <div style={styles.chatPreviewList}>
                {previewMessages.map((message) => (
                  <div
                    key={message.id}
                    style={{
                      ...styles.chatPreviewBubble,
                      ...(message.role === "user"
                        ? styles.chatPreviewBubbleUser
                        : styles.chatPreviewBubbleBot),
                    }}
                  >
                    <span style={styles.chatPreviewText}>{message.text}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={styles.chatPreviewHint}>아직 대화가 없어요.</div>
            )}
            {liveTranscript ? (
              <div style={styles.chatPreviewTyping}>
                <span style={styles.chatPreviewTypingDot} />
                <span style={styles.chatPreviewTypingDot} />
                <span style={styles.chatPreviewTypingDot} />
                <span style={styles.chatPreviewLive}>듣는 중...</span>
              </div>
            ) : null}
          </button>
        )}

      </div>
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            style={styles.chatOverlay}
            onClick={() => setIsChatOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              style={styles.chatPanel}
              onClick={(event) => event.stopPropagation()}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
            >
              <span style={styles.chatPanelDistort} aria-hidden />
              <span style={styles.chatPanelTint} aria-hidden />
              <span style={styles.chatPanelShine} aria-hidden />
              <div style={styles.chatPanelHeader}>
                <div style={styles.chatPanelHeaderLeft}>
                  <div style={styles.chatPanelAvatar}>쑥</div>
                  <div style={styles.chatPanelIdentity}>
                    <div style={styles.chatPanelTitle}>쑥쑥이와의 대화</div>
                    <div style={styles.chatPanelSubTitle}>실시간 상담 대화</div>
                  </div>
                </div>
                <button
                  type="button"
                  style={styles.chatPanelClose}
                  onClick={() => setIsChatOpen(false)}
                >
                  닫기
                </button>
              </div>
              <div style={styles.chatList}>
                {chatMessages.length > 0 ? (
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
                ) : (
                  <div style={styles.chatEmpty}>아직 대화가 없어요.</div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
    // Removed background/shadow as requested
    background: "transparent",
    pointerEvents: "auto" as const,
  },
  liquidSvg: {
    position: "absolute" as const,
    width: 0,
    height: 0,
  },
  greetingBubble: {
    position: "absolute" as const,
    top: "27%",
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
  characterHitArea: {
    position: "absolute" as const,
    top: "58%",
    left: "50%",
    width: "min(78vw, 390px)",
    height: "min(68vh, 430px)",
    transform: "translate(-50%, -50%)",
    border: "none",
    background: "transparent",
    cursor: "pointer",
    pointerEvents: "auto" as const,
    zIndex: 8,
  },
  characterHitGlow: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "45%",
    background:
      "radial-gradient(circle at 45% 40%, rgba(255,255,255,0.25), rgba(255,255,255,0) 60%)",
    opacity: 0.08,
    pointerEvents: "none" as const,
  },
  voicePanel: {
    position: "relative" as const,
    width: "320px",
    maxWidth: "86vw",
    padding: "14px 18px",
    marginBottom: "10px",
    alignSelf: "center" as const,
    borderRadius: "26px",
    background: "rgba(255,255,255,0.18)",
    backdropFilter: "blur(14px) saturate(1.8)",
    border: "1px solid rgba(255,255,255,0.3)",
    boxShadow:
      "0 16px 34px rgba(0,0,0,0.26), inset 2px 2px 6px rgba(255,255,255,0.5), inset -2px -2px 6px rgba(0,0,0,0.1)",
    overflow: "hidden",
    isolation: "isolate" as const,
    zIndex: 5,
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
    fontFamily:
      "NanumSquareB, NanumBarunGothic, sans-serif",
  },
  chatPreview: {
    position: "absolute" as const,
    top: "18%",
    left: "50%",
    transform: "translateX(-50%)",
    width: "340px",
    maxWidth: "88vw",
    overflow: "hidden" as const,
    isolation: "isolate" as const,
    border: "1px solid rgba(255,255,255,0.42)",
    background: "rgba(255,255,255,0.14)",
    backdropFilter: "blur(18px) saturate(1.65)",
    WebkitBackdropFilter: "blur(18px) saturate(1.65)",
    borderRadius: "18px",
    padding: "14px 16px",
    textAlign: "left" as const,
    cursor: "pointer",
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
    borderStyle: "solid" as const,
    outline: "none",
    boxShadow:
      "0 12px 30px rgba(0,0,0,0.26), inset 2px 2px 6px rgba(255,255,255,0.48), inset -2px -2px 7px rgba(0,0,0,0.18)",
    maxHeight: "200px",
    zIndex: 5,
  },
  chatPreviewDistort: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "18px",
    filter: "url(#glass-distortion)",
    opacity: 0.82,
    pointerEvents: "none" as const,
  },
  chatPreviewTint: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "18px",
    background:
      "linear-gradient(145deg, rgba(255,255,255,0.32), rgba(255,255,255,0.06) 62%, rgba(255,255,255,0) 100%)",
    pointerEvents: "none" as const,
  },
  chatPreviewShine: {
    position: "absolute" as const,
    top: "-55%",
    left: "-18%",
    width: "78%",
    height: "155%",
    background:
      "radial-gradient(circle at 32% 26%, rgba(255,255,255,0.75), rgba(255,255,255,0) 62%)",
    opacity: 0.36,
    pointerEvents: "none" as const,
  },
  chatPreviewHeader: {
    position: "relative" as const,
    zIndex: 2,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
  },
  chatPreviewHeaderLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minWidth: 0,
  },
  chatPreviewAvatar: {
    width: "30px",
    height: "30px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    fontSize: "12px",
    fontWeight: 800,
    color: "#FFFFFF",
    background:
      "linear-gradient(150deg, rgba(255,255,255,0.38), rgba(255,255,255,0.14))",
    border: "1px solid rgba(255,255,255,0.5)",
    boxShadow:
      "inset 1px 1px 2px rgba(255,255,255,0.55), 0 4px 10px rgba(0,0,0,0.2)",
  },
  chatPreviewIdentity: {
    display: "flex",
    flexDirection: "column" as const,
    minWidth: 0,
    gap: "2px",
  },
  chatPreviewTitle: {
    fontSize: "13px",
    fontWeight: 700,
    color: "#FFFFFF",
    textShadow: "0 1px 2px rgba(0,0,0,0.45)",
    whiteSpace: "nowrap" as const,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  chatPreviewSubTitle: {
    fontSize: "11px",
    color: "rgba(255,255,255,0.82)",
    textShadow: "0 1px 2px rgba(0,0,0,0.4)",
    whiteSpace: "nowrap" as const,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  chatPreviewBadge: {
    fontSize: "11px",
    fontWeight: 800,
    color: "#FFFFFF",
    background:
      "linear-gradient(145deg, rgba(255,255,255,0.26), rgba(255,255,255,0.12))",
    border: "1px solid rgba(255,255,255,0.42)",
    padding: "4px 11px",
    borderRadius: "999px",
    textShadow: "0 1px 2px rgba(0,0,0,0.45)",
    flexShrink: 0,
  },
  chatPreviewList: {
    position: "relative" as const,
    zIndex: 2,
    display: "flex",
    flexDirection: "column" as const,
    gap: "6px",
    marginTop: "2px",
    maxHeight: "110px",
    overflowY: "auto" as const,
    paddingRight: "2px",
  },
  chatPreviewBubble: {
    display: "flex",
    maxWidth: "88%",
    padding: "8px 10px",
    borderRadius: "12px",
    border: "1px solid rgba(255,255,255,0.42)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    boxShadow:
      "0 6px 12px rgba(0,0,0,0.2), inset 1px 1px 2px rgba(255,255,255,0.35)",
  },
  chatPreviewBubbleUser: {
    alignSelf: "flex-end" as const,
    background:
      "linear-gradient(140deg, rgba(64,182,130,0.36), rgba(37,124,92,0.3))",
    borderBottomRightRadius: "5px",
  },
  chatPreviewBubbleBot: {
    alignSelf: "flex-start" as const,
    background:
      "linear-gradient(140deg, rgba(255,255,255,0.24), rgba(255,255,255,0.1))",
    borderBottomLeftRadius: "5px",
  },
  chatPreviewText: {
    fontSize: "13px",
    lineHeight: "1.4",
    color: "#FFFFFF",
    textShadow: "0 1px 2px rgba(0,0,0,0.42)",
    wordBreak: "break-word" as const,
  },
  chatPreviewHint: {
    position: "relative" as const,
    zIndex: 2,
    fontSize: "12px",
    color: "rgba(255,255,255,0.85)",
    fontWeight: 600,
    textShadow: "0 1px 2px rgba(0,0,0,0.4)",
  },
  chatPreviewTyping: {
    position: "relative" as const,
    zIndex: 2,
    display: "inline-flex",
    alignItems: "center",
    alignSelf: "flex-start" as const,
    gap: "5px",
    marginTop: "2px",
    padding: "6px 10px",
    borderRadius: "12px",
    background:
      "linear-gradient(140deg, rgba(255,255,255,0.2), rgba(255,255,255,0.08))",
    border: "1px solid rgba(255,255,255,0.42)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
  },
  chatPreviewTypingDot: {
    width: "5px",
    height: "5px",
    borderRadius: "50%",
    backgroundColor: "rgba(255,255,255,0.9)",
    boxShadow: "0 0 4px rgba(255,255,255,0.5)",
  },
  chatPreviewLive: {
    fontSize: "12px",
    color: "rgba(255,255,255,0.9)",
    fontStyle: "italic",
    textShadow: "0 1px 2px rgba(0,0,0,0.42)",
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
    position: "relative" as const,
    overflow: "hidden" as const,
    isolation: "isolate" as const,
    background: "rgba(255,255,255,0.16)",
    backdropFilter: "blur(24px) saturate(1.6)",
    WebkitBackdropFilter: "blur(24px) saturate(1.6)",
    border: "1px solid rgba(255,255,255,0.45)",
    borderRadius: "20px",
    padding: "16px",
    boxShadow:
      "0 16px 36px rgba(0,0,0,0.3), inset 2px 2px 6px rgba(255,255,255,0.45), inset -2px -2px 7px rgba(0,0,0,0.16)",
    display: "flex",
    flexDirection: "column" as const,
    maxHeight: "80vh",
  },
  chatPanelDistort: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "20px",
    filter: "url(#glass-distortion)",
    opacity: 0.85,
    pointerEvents: "none" as const,
  },
  chatPanelTint: {
    position: "absolute" as const,
    inset: 0,
    borderRadius: "20px",
    background:
      "linear-gradient(150deg, rgba(255,255,255,0.32), rgba(255,255,255,0.08) 58%, rgba(255,255,255,0) 100%)",
    pointerEvents: "none" as const,
  },
  chatPanelShine: {
    position: "absolute" as const,
    top: "-45%",
    left: "-20%",
    width: "74%",
    height: "150%",
    background:
      "radial-gradient(circle at 36% 34%, rgba(255,255,255,0.72), rgba(255,255,255,0) 66%)",
    opacity: 0.3,
    pointerEvents: "none" as const,
  },
  chatPanelHeader: {
    position: "relative" as const,
    zIndex: 2,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  chatPanelHeaderLeft: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minWidth: 0,
  },
  chatPanelAvatar: {
    width: "34px",
    height: "34px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    fontSize: "13px",
    fontWeight: 800,
    color: "#FFFFFF",
    background:
      "linear-gradient(150deg, rgba(255,255,255,0.35), rgba(255,255,255,0.12))",
    border: "1px solid rgba(255,255,255,0.48)",
    boxShadow:
      "inset 1px 1px 2px rgba(255,255,255,0.5), 0 4px 10px rgba(0,0,0,0.22)",
  },
  chatPanelIdentity: {
    display: "flex",
    flexDirection: "column" as const,
    minWidth: 0,
  },
  chatPanelTitle: {
    fontSize: "16px",
    fontWeight: 700,
    color: "#FFFFFF",
    textShadow: "0 1px 2px rgba(0,0,0,0.45)",
    whiteSpace: "nowrap" as const,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  chatPanelSubTitle: {
    fontSize: "12px",
    color: "rgba(255,255,255,0.8)",
    textShadow: "0 1px 2px rgba(0,0,0,0.4)",
  },
  chatPanelClose: {
    border: "1px solid rgba(255,255,255,0.4)",
    background: "rgba(255,255,255,0.24)",
    color: "#FFFFFF",
    textShadow: "0 1px 2px rgba(0,0,0,0.35)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    borderRadius: "999px",
    padding: "6px 12px",
    cursor: "pointer",
    fontWeight: 600,
  },
  chatList: {
    position: "relative" as const,
    zIndex: 2,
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
    background: "rgba(204, 230, 205, 0.34)",
    border: "1px solid rgba(255,255,255,0.42)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
  },
  chatItemBot: {
    alignSelf: "flex-start" as const,
    background: "rgba(255,255,255,0.24)",
    border: "1px solid rgba(255,255,255,0.42)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
  },
  chatItemRole: {
    fontSize: "12px",
    fontWeight: 800,
    color: "rgba(255,255,255,0.9)",
    textShadow: "0 1px 2px rgba(0,0,0,0.45)",
  },
  chatItemText: {
    fontSize: "15px",
    color: "#FFFFFF",
    lineHeight: "1.5",
    textShadow: "0 1px 2px rgba(0,0,0,0.45)",
  },
  chatEmpty: {
    fontSize: "14px",
    color: "#9AA79C",
    textAlign: "center" as const,
    padding: "20px 0",
  },
};

export default ParentChatPage;
