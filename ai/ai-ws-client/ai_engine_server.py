import json
import time
from dataclasses import dataclass
from typing import Dict, Optional, Any

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# 개발 단계: CORS 넉넉히 (나중에 프론트 주소로 제한)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Session Registry ---

@dataclass
class SessionState:
    session_id: str
    mode: str
    connected_at: float
    # 오디오 통계(디버그용)
    audio_bytes_received: int = 0
    audio_frames_received: int = 0

sessions: Dict[str, SessionState] = {}


async def send_event(ws: WebSocket, event: str, **payload: Any) -> None:
    """Send JSON event to client."""
    msg = {"event": event, **payload}
    await ws.send_text(json.dumps(msg, ensure_ascii=False))


def parse_query(ws: WebSocket) -> tuple[str, str]:
    # FastAPI WebSocket에서 query_params 접근 가능
    qp = ws.query_params
    session_id = qp.get("session_id", "test")
    mode = qp.get("mode", "parent")
    return session_id, mode


@app.get("/health")
def health():
    return {"ok": True}


@app.websocket("/ws/chat")
async def ws_chat(ws: WebSocket):
    await ws.accept()
    session_id, mode = parse_query(ws)

    # 세션 등록
    state = SessionState(session_id=session_id, mode=mode, connected_at=time.time())
    sessions[session_id] = state

    await send_event(ws, "server.ready", session_id=session_id, mode=mode)
    print(f"[WS] connected session_id={session_id} mode={mode}")

    try:
        while True:
            msg = await ws.receive()

            # 1) Binary audio frame (Int16 PCM bytes)
            if "bytes" in msg and msg["bytes"] is not None:
                audio_bytes: bytes = msg["bytes"]
                state.audio_bytes_received += len(audio_bytes)
                state.audio_frames_received += 1

                # 디버그: 50프레임마다 partial 이벤트 흉내
                if state.audio_frames_received % 50 == 0:
                    await send_event(
                        ws,
                        "stt.partial",
                        text=f"(debug) audio_frames={state.audio_frames_received}, bytes={state.audio_bytes_received}",
                        seq=state.audio_frames_received,
                    )

                # TODO: 여기서 streaming STT(WhisperLive/faster-whisper)로 넘기면 됨
                continue

            # 2) Text JSON control/event
            if "text" in msg and msg["text"] is not None:
                try:
                    data = json.loads(msg["text"])
                    event = data.get("event", "unknown")
                except Exception:
                    await send_event(ws, "error", code="BAD_JSON", message="Invalid JSON")
                    continue

                if event == "control.start":
                    await send_event(ws, "control.ack", action="start")
                elif event == "control.stop":
                    await send_event(ws, "control.ack", action="stop")
                elif event == "control.interrupt":
                    # 실제로는 여기서 TTS 재생 중단/큐 flush를 트리거
                    await send_event(ws, "control.interrupt")
                elif event == "ping":
                    await send_event(ws, "pong", ts=time.time())
                else:
                    await send_event(ws, "info", message=f"unknown event: {event}")

                continue

            # 예외 케이스
            await send_event(ws, "error", code="UNKNOWN_MESSAGE", message="Unknown WS message format")

    except WebSocketDisconnect:
        print(f"[WS] disconnected session_id={session_id}")
    except Exception as e:
        print(f"[WS] error session_id={session_id} err={e}")
    finally:
        # 세션 정리
        sessions.pop(session_id, None)
