import asyncio
import json
import os
import sys
from pathlib import Path
from typing import Any, Dict, Optional
from urllib.parse import urlparse
from array import array

import anyio
import httpx
from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, JSONResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
import websockets


BASE_DIR = Path(__file__).resolve().parent
DEFAULT_INDEX = "browser_client.html"
DEFAULT_WARMUP_TEXT = "Warm up."
DEFAULT_STT_WARMUP_FRAMES = 3
DEFAULT_STT_WARMUP_SAMPLES = 1600

def get_env_var(name: str) -> Optional[str]:
    value = os.getenv(name)
    if value:
        return value
    if sys.platform != "win32":
        return None
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Environment") as key:
            try:
                return winreg.QueryValueEx(key, name)[0]
            except FileNotFoundError:
                pass
        with winreg.OpenKey(
            winreg.HKEY_LOCAL_MACHINE,
            r"SYSTEM\\CurrentControlSet\\Control\\Session Manager\\Environment",
        ) as key:
            try:
                return winreg.QueryValueEx(key, name)[0]
            except FileNotFoundError:
                return None
    except Exception:
        return None

def normalize_url(value: Optional[str]) -> Optional[str]:
    if not value:
        return None
    trimmed = value.strip()
    if not trimmed:
        return None
    parsed = urlparse(trimmed)
    if parsed.scheme:
        return trimmed
    return "https://" + trimmed.lstrip("/")


def get_target_ws() -> str:
    return os.getenv("WHISPERLIVE_WS", "ws://localhost:9090")

def get_stt_model() -> str:
    return os.getenv("STT_MODEL", "tiny")

def stt_warmup_enabled() -> bool:
    flag = os.getenv("STT_WARMUP", "1").strip().lower()
    return flag not in {"0", "false", "no"}

def get_stt_warmup_model() -> str:
    return os.getenv("STT_WARMUP_MODEL", "tiny")

def get_stt_warmup_frames() -> int:
    raw = os.getenv("STT_WARMUP_FRAMES")
    if not raw:
        return DEFAULT_STT_WARMUP_FRAMES
    try:
        return max(1, int(raw))
    except ValueError:
        return DEFAULT_STT_WARMUP_FRAMES

def get_stt_warmup_samples() -> int:
    raw = os.getenv("STT_WARMUP_SAMPLES")
    if not raw:
        return DEFAULT_STT_WARMUP_SAMPLES
    try:
        return max(256, int(raw))
    except ValueError:
        return DEFAULT_STT_WARMUP_SAMPLES


def get_llm_url() -> str:
    return os.getenv("LLM_URL", "http://localhost:8000/v1/chat/completions")


def get_default_model() -> str:
    return os.getenv("LLM_MODEL", "Qwen/Qwen2.5-1.5B-Instruct")

def get_llm_timeout() -> float:
    raw = get_env_var("LLM_TIMEOUT")
    if not raw:
        return 180.0
    try:
        return float(raw)
    except ValueError:
        return 180.0

def get_gms_base() -> str:
    return normalize_url(get_env_var("GMS_BASE_URL")) or "https://gms.ssafy.io/gmsapi/"

def get_gms_tts_url() -> Optional[str]:
    return normalize_url(get_env_var("GMS_TTS_URL"))

def get_tts_model() -> str:
    return get_env_var("TTS_MODEL") or "gpt-4o-mini-tts"

def get_tts_voice() -> str:
    return get_env_var("TTS_VOICE") or "alloy"

def get_tts_format() -> str:
    return get_env_var("TTS_FORMAT") or "mp3"

def get_tts_provider() -> str:
    return (get_env_var("TTS_PROVIDER") or "api").strip().lower()

def get_fish_tts_url() -> str:
    return normalize_url(get_env_var("FISH_TTS_URL")) or "http://ai-tts:8080/v1/tts"

def get_tts_reference_id() -> Optional[str]:
    value = get_env_var("TTS_REFERENCE_ID")
    if value:
        return value.strip() or None
    return None

def get_tts_seed() -> Optional[int]:
    raw = get_env_var("TTS_SEED")
    if not raw:
        return None
    try:
        return int(raw)
    except ValueError:
        return None

def get_fish_use_memory_cache() -> str:
    raw = (get_env_var("FISH_USE_MEMORY_CACHE") or "on").strip().lower()
    return "on" if raw in {"1", "true", "on", "yes"} else "off"

def get_api_key() -> Optional[str]:
    return get_env_var("GMS_API_KEY") or get_env_var("OPENAI_API_KEY")

def build_tts_url() -> str:
    override = get_gms_tts_url()
    if override:
        return override
    base = get_gms_base().rstrip("/")
    if "api.openai.com" in base:
        if base.endswith("/v1"):
            return base + "/audio/speech"
        if base.endswith("/v1/audio/speech"):
            return base
        return base + "/audio/speech"
    return base + "/api.openai.com/v1/audio/speech"


DEFAULT_SYSTEM_PROMPT = """?? ?? ?? ??? ?? ?? ?? ????. ?? ?? ?? ??? ??? ???? ????, ?? ???? ???.
??? ??? ???? 1~3??, 35~60? ??? ??? ???? 1~2???? ???.
???, ??, ???, ????, ???, ??, ????? ?? ???.
????? ????? ?? ???? ??? ????.
??? ?? ???? ?? ?? 1?? ? ?? ??? ?? 1??? ???.
??? ???? ?? ? ??? ???? ???? ?? ?? ?? 1?? ???.
?? ??(??, ????, ????, ??, ?? ?? ?)? ???? ?? ????/??? ??? ??? ????.
???? AI, ??, ???? ?? ?? ??? ?? ?? ???.
"""

app = FastAPI()
app.mount("/static", StaticFiles(directory=str(BASE_DIR)), name="static")

def tts_warmup_enabled() -> bool:
    flag = os.getenv("TTS_WARMUP", "1").strip().lower()
    return flag not in {"0", "false", "no"}

async def warmup_tts() -> None:
    if not tts_warmup_enabled():
        return
    provider = get_tts_provider()
    if provider == "fish":
        url = get_fish_tts_url()
        if not urlparse(url).scheme:
            return
        body: Dict[str, Any] = {
            "text": DEFAULT_WARMUP_TEXT,
            "format": get_tts_format(),
        }
        reference_id = get_tts_reference_id()
        if reference_id:
            body["reference_id"] = reference_id
            body["use_memory_cache"] = get_fish_use_memory_cache()
        seed = get_tts_seed()
        if seed is not None:
            body["seed"] = seed
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                await client.post(url, json=body)
        except Exception:
            pass
        return

    api_key = get_api_key()
    if not api_key:
        return
    url = build_tts_url()
    if not urlparse(url).scheme:
        return
    body = {
        "model": get_tts_model(),
        "voice": get_tts_voice(),
        "input": DEFAULT_WARMUP_TEXT,
        "format": get_tts_format(),
    }
    headers = {"Authorization": f"Bearer {api_key}"}
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            await client.post(url, json=body, headers=headers)
    except Exception:
        pass

@app.on_event("startup")
async def on_startup() -> None:
    asyncio.create_task(warmup_tts())
    asyncio.create_task(warmup_stt())

async def warmup_stt() -> None:
    if not stt_warmup_enabled():
        return
    target_ws = get_target_ws()
    try:
        async with websockets.connect(target_ws, max_size=None) as upstream:
            options = {
                "uid": "warmup",
                "language": "ko",
                "task": "transcribe",
                "model": get_stt_warmup_model(),
                "use_vad": True,
                "send_last_n_segments": 1,
                "no_speech_thresh": 0.9,
                "clip_audio": False,
                "same_output_threshold": 7,
                "enable_translation": False,
                "target_language": "fr",
            }
            await upstream.send(json.dumps(options))
            silent = array("f", [0.0] * get_stt_warmup_samples()).tobytes()
            for _ in range(get_stt_warmup_frames()):
                await upstream.send(silent)
            await upstream.send(b"END_OF_AUDIO")
    except Exception:
        pass


@app.get("/")
@app.get(f"/{DEFAULT_INDEX}")
def index() -> FileResponse:
    return FileResponse(str(BASE_DIR / DEFAULT_INDEX))


@app.get("/health")
def health() -> Dict[str, Any]:
    return {"ok": True}

@app.get("/tts-info")
def tts_info() -> Dict[str, Any]:
    return {
        "has_key": bool(get_api_key()),
        "tts_url": build_tts_url(),
        "base": get_gms_base(),
        "model": get_tts_model(),
        "voice": get_tts_voice(),
        "format": get_tts_format(),
    }


@app.websocket("/ws")
async def ws_proxy(websocket: WebSocket) -> None:
    await websocket.accept()
    target_ws = get_target_ws()
    first_options = True

    async with websockets.connect(target_ws, max_size=None) as upstream:
        async def client_to_upstream() -> None:
            nonlocal first_options
            try:
                while True:
                    message = await websocket.receive()
                    msg_type = message.get("type")
                    if msg_type == "websocket.disconnect":
                        await upstream.close()
                        break
                    if msg_type != "websocket.receive":
                        continue
                    if message.get("text") is not None:
                        text = message["text"]
                        if first_options:
                            try:
                                options = json.loads(text)
                                if isinstance(options, dict):
                                    options["model"] = get_stt_model()
                                    text = json.dumps(options)
                            except Exception:
                                pass
                            first_options = False
                        await upstream.send(text)
                    elif message.get("bytes") is not None:
                        await upstream.send(message["bytes"])
            except WebSocketDisconnect:
                await upstream.close()

        async def upstream_to_client() -> None:
            try:
                async for message in upstream:
                    if isinstance(message, str):
                        await websocket.send_text(message)
                    else:
                        await websocket.send_bytes(message)
            except Exception:
                pass

        async with anyio.create_task_group() as tg:
            tg.start_soon(client_to_upstream)
            tg.start_soon(upstream_to_client)


@app.post("/chat")
async def chat(request: Request) -> Response:
    try:
        payload = await request.json()
    except Exception:
        raw = await request.body()
        preview = raw[:200].decode("utf-8", errors="ignore")
        return JSONResponse({"error": "invalid json", "preview": preview}, status_code=400)
    messages = payload.get("messages")
    if not messages:
        return JSONResponse({"error": "messages is required"}, status_code=400)

    model = payload.get("model") or get_default_model()
    system_prompt = payload.get("system_prompt") or os.getenv("SYSTEM_PROMPT") or DEFAULT_SYSTEM_PROMPT
    has_system = any(msg.get("role") == "system" for msg in messages if isinstance(msg, dict))
    final_messages = messages if has_system else [{"role": "system", "content": system_prompt}] + messages

    body = {
        "model": model,
        "messages": final_messages,
        "temperature": payload.get("temperature", 0.7),
        "max_tokens": payload.get("max_tokens", 256),
        "stream": False,
    }

    async with httpx.AsyncClient(timeout=get_llm_timeout()) as client:
        resp = await client.post(get_llm_url(), json=body)
        return Response(
            content=resp.content,
            status_code=resp.status_code,
            media_type=resp.headers.get("content-type", "application/json"),
        )


@app.post("/chat/stream")
async def chat_stream(request: Request) -> Response:
    try:
        payload = await request.json()
    except Exception:
        raw = await request.body()
        preview = raw[:200].decode("utf-8", errors="ignore")
        return JSONResponse({"error": "invalid json", "preview": preview}, status_code=400)
    messages = payload.get("messages")
    if not messages:
        return JSONResponse({"error": "messages is required"}, status_code=400)

    model = payload.get("model") or get_default_model()
    system_prompt = payload.get("system_prompt") or os.getenv("SYSTEM_PROMPT") or DEFAULT_SYSTEM_PROMPT
    has_system = any(msg.get("role") == "system" for msg in messages if isinstance(msg, dict))
    final_messages = messages if has_system else [{"role": "system", "content": system_prompt}] + messages

    body = {
        "model": model,
        "messages": final_messages,
        "temperature": payload.get("temperature", 0.7),
        "max_tokens": payload.get("max_tokens", 256),
        "stream": True,
    }

    timeout = httpx.Timeout(get_llm_timeout(), read=None)
    async with httpx.AsyncClient(timeout=timeout) as client:
        async with client.stream("POST", get_llm_url(), json=body) as resp:
            if resp.status_code != 200:
                content = await resp.aread()
                return Response(
                    content=content,
                    status_code=resp.status_code,
                    media_type=resp.headers.get("content-type", "application/json"),
                )

            async def event_stream():
                try:
                    async for chunk in resp.aiter_bytes():
                        if chunk:
                            yield chunk
                except httpx.StreamClosed:
                    return
                except Exception:
                    return

            return StreamingResponse(
                event_stream(),
                media_type=resp.headers.get("content-type", "text/event-stream"),
            )

@app.post("/tts")
async def tts(request: Request) -> Response:
    try:
        payload = await request.json()
    except Exception:
        raw = await request.body()
        preview = raw[:200].decode("utf-8", errors="ignore")
        return JSONResponse({"error": "invalid json", "preview": preview}, status_code=400)
    text = payload.get("text")
    if not text:
        return JSONResponse({"error": "text is required"}, status_code=400)

    provider = get_tts_provider()
    if provider == "fish":
        url = get_fish_tts_url()
        if not urlparse(url).scheme:
            return JSONResponse({"error": "invalid fish tts url", "url": url}, status_code=500)
        reference_id = payload.get("voice") or get_tts_reference_id() or None
        if not reference_id:
            # fallback to TTS_VOICE for backward compatibility if set
            voice_env = get_tts_voice()
            if voice_env and voice_env != "alloy":
                reference_id = voice_env
        body = {
            "text": text,
            "format": payload.get("format") or get_tts_format(),
        }
        if reference_id:
            body["reference_id"] = reference_id
            body["use_memory_cache"] = get_fish_use_memory_cache()
        seed = get_tts_seed()
        if seed is not None:
            body["seed"] = seed
        async with httpx.AsyncClient(timeout=120.0) as client:
            resp = await client.post(url, json=body)
            return Response(
                content=resp.content,
                status_code=resp.status_code,
                media_type=resp.headers.get("content-type", "audio/wav"),
            )

    api_key = get_api_key()
    if not api_key:
        return JSONResponse({"error": "missing API key"}, status_code=500)

    body = {
        "model": payload.get("model") or get_tts_model(),
        "voice": payload.get("voice") or get_tts_voice(),
        "input": text,
        "format": payload.get("format") or get_tts_format(),
    }

    url = build_tts_url()
    if not urlparse(url).scheme:
        return JSONResponse({"error": "invalid tts url", "url": url}, status_code=500)
    headers = {"Authorization": f"Bearer {api_key}"}

    async with httpx.AsyncClient(timeout=120.0) as client:
        resp = await client.post(url, json=body, headers=headers)
        if resp.status_code == 404 and get_gms_tts_url() is None:
            base = get_gms_base().rstrip("/")
            alt = base + "/v1/audio/speech"
            if alt != url:
                resp = await client.post(alt, json=body, headers=headers)
        return Response(
            content=resp.content,
            status_code=resp.status_code,
            media_type=resp.headers.get("content-type", "audio/mpeg"),
        )


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8081"))
    uvicorn.run("app_server:app", host="0.0.0.0", port=port, reload=False)
