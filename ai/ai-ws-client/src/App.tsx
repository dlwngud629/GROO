import { useEffect, useRef, useState } from "react";

type WsEvent =
  | { event: "stt.partial"; text: string }
  | { event: "stt.final"; text: string }
  | { event: "bot.text"; text: string; is_final?: boolean }
  | { event: "error"; code: string; message: string }
  | { event: string; [k: string]: any };

function floatTo16BitPCM(float32: Float32Array) {
  const out = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i++) {
    let s = Math.max(-1, Math.min(1, float32[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

// 아주 단순한 리샘플러: inputRate -> 16000
function downsampleTo16k(input: Float32Array, inputRate: number) {
  const targetRate = 16000;
  if (inputRate === targetRate) return input;

  const ratio = inputRate / targetRate;
  const newLen = Math.floor(input.length / ratio);
  const out = new Float32Array(newLen);

  let offset = 0;
  for (let i = 0; i < newLen; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.floor((i + 1) * ratio);
    let sum = 0;
    let count = 0;
    for (let j = start; j < end && j < input.length; j++) {
      sum += input[j];
      count++;
    }
    out[i] = count > 0 ? sum / count : input[Math.min(start, input.length - 1)];
    offset = end;
  }
  return out;
}

export default function App() {
  const [wsUrl, setWsUrl] = useState(
    "ws://172.20.10.3:8000/ws/chat?session_id=test&mode=parent"
  );
  const [connected, setConnected] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [log, setLog] = useState<string[]>([]);

  const wsRef = useRef<WebSocket | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // 오디오 프레임을 쌓았다가 20ms(=320 samples @16k) 단위로 전송
  const pcmBufferRef = useRef<Int16Array[]>([]);
  const pcmBufferedSamplesRef = useRef<number>(0);

  const appendLog = (s: string) => setLog((prev) => [s, ...prev].slice(0, 200));

  const connect = () => {
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      appendLog("WS already open/connecting");
      return;
    }
    const ws = new WebSocket(wsUrl);
    ws.binaryType = "arraybuffer";
    ws.onopen = () => {
      wsRef.current = ws;
      setConnected(true);
      appendLog("WS connected");
      // 선택: 서버에 start 이벤트
      ws.send(JSON.stringify({ event: "control.start" }));
    };
    ws.onclose = () => {
      setConnected(false);
      appendLog("WS closed");
    };
    ws.onerror = () => appendLog("WS error");
    ws.onmessage = (evt) => {
      // 서버에서 JSON 또는 binary가 올 수 있음
      if (typeof evt.data === "string") {
        try {
          const data = JSON.parse(evt.data) as WsEvent;
          appendLog(`<= ${data.event} ${data.text ? ": " + data.text : ""}`);
        } catch {
          appendLog(`<= (text) ${evt.data}`);
        }
      } else {
        appendLog(`<= (binary ${evt.data.byteLength} bytes)`);
        // TODO: bot.audio를 binary로 받는 구조면 여기서 재생 로직 추가
      }
    };
  };

  const disconnect = () => {
    if (wsRef.current) {
      try {
        wsRef.current.send(JSON.stringify({ event: "control.stop" }));
      } catch {}
      wsRef.current.close();
      wsRef.current = null;
    }
    setConnected(false);
  };

  const flushPcmFrames = () => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    // 20ms @16kHz = 320 samples
    const frameSamples = 320;

    // pcmBufferRef에는 Int16Array 청크들이 들어있음
    // 하나로 합쳐서 frameSamples 단위로 뽑아 보냄
    let totalSamples = pcmBufferedSamplesRef.current;
    if (totalSamples < frameSamples) return;

    // concat
    const chunks = pcmBufferRef.current;
    const merged = new Int16Array(totalSamples);
    let pos = 0;
    for (const c of chunks) {
      merged.set(c, pos);
      pos += c.length;
    }

    let offset = 0;
    while (totalSamples - offset >= frameSamples) {
      const frame = merged.subarray(offset, offset + frameSamples);
      // binary(ArrayBuffer)로 전송
      ws.send(frame.buffer.slice(frame.byteOffset, frame.byteOffset + frame.byteLength));
      offset += frameSamples;
    }

    // 남은 찌꺼기 다시 버퍼에 넣기
    const remain = merged.subarray(offset);
    pcmBufferRef.current = remain.length ? [remain] : [];
    pcmBufferedSamplesRef.current = remain.length;
  };

  const startStreaming = async () => {
    if (streaming) return;
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      appendLog("WS not connected");
      return;
    }

    // 마이크 권한
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
      video: false,
    });
    streamRef.current = stream;

    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    const audioCtx = new AudioCtx();
    audioCtxRef.current = audioCtx;

    await audioCtx.audioWorklet.addModule("/pcm-worklet.js");
    const source = audioCtx.createMediaStreamSource(stream);
    sourceRef.current = source;

    const node = new AudioWorkletNode(audioCtx, "pcm-worklet");
    workletNodeRef.current = node;

    node.port.onmessage = (e: MessageEvent) => {
      if (!e.data || e.data.type !== "audio") return;
      const floatChunk = e.data.data as Float32Array;

      const down = downsampleTo16k(floatChunk, audioCtx.sampleRate);
      const pcm16 = floatTo16BitPCM(down);

      pcmBufferRef.current.push(pcm16);
      pcmBufferedSamplesRef.current += pcm16.length;

      flushPcmFrames();
    };

    source.connect(node);
    // node.connect(audioCtx.destination); // 스피커로 내보내면 하울링 위험. 테스트에선 연결하지 마.

    setStreaming(true);
    appendLog("Mic streaming started");
  };

  const stopStreaming = async () => {
    setStreaming(false);
    appendLog("Mic streaming stopped");

    try {
      workletNodeRef.current?.disconnect();
      sourceRef.current?.disconnect();
    } catch {}

    workletNodeRef.current = null;
    sourceRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (audioCtxRef.current) {
      await audioCtxRef.current.close();
      audioCtxRef.current = null;
    }

    // 버퍼 정리
    pcmBufferRef.current = [];
    pcmBufferedSamplesRef.current = 0;
  };

  useEffect(() => {
    return () => {
      stopStreaming();
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ fontFamily: "sans-serif", padding: 16, maxWidth: 900 }}>
      <h2>AI WS Test Client (Windows/Chrome)</h2>

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
        <input
          style={{ flex: 1, padding: 8 }}
          value={wsUrl}
          onChange={(e) => setWsUrl(e.target.value)}
        />
        <button onClick={connect} disabled={connected}>
          Connect
        </button>
        <button onClick={disconnect} disabled={!connected}>
          Disconnect
        </button>
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }}>
        <button onClick={startStreaming} disabled={!connected || streaming}>
          Start Mic
        </button>
        <button onClick={stopStreaming} disabled={!streaming}>
          Stop Mic
        </button>
        <button
          onClick={() => wsRef.current?.send(JSON.stringify({ event: "control.interrupt" }))}
          disabled={!connected}
        >
          Interrupt
        </button>
        <div>
          WS: {connected ? "ON" : "OFF"} / MIC: {streaming ? "ON" : "OFF"}
        </div>
      </div>

      <h3>Logs</h3>
      <pre style={{ background: "#111", color: "#0f0", padding: 12, height: 380, overflow: "auto" }}>
        {log.join("\n")}
      </pre>
    </div>
  );
}
