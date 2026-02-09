import asyncio
import io
import json
import os
import sys
import time
import uuid
import shutil
import subprocess
import tempfile
from datetime import datetime
from pathlib import Path
from typing import Any, AsyncIterator, Dict, List, Optional, Tuple
from urllib.parse import urlparse
from array import array
from collections import OrderedDict
import hashlib
from contextlib import nullcontext

import anyio
import httpx
from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, JSONResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
import websockets

try:
    import webrtcvad
    VAD_AVAILABLE = True
except Exception:
    webrtcvad = None
    VAD_AVAILABLE = False

try:
    from pydub import AudioSegment
    from pydub.silence import detect_nonsilent
    PYDUB_AVAILABLE = True
except Exception:
    AudioSegment = None
    detect_nonsilent = None
    PYDUB_AVAILABLE = False

try:
    from pykospacing import Spacing
    SPACING_AVAILABLE = True
except Exception:
    Spacing = None
    SPACING_AVAILABLE = False

try:
    from hanspell import spell_checker
    HANSPELL_AVAILABLE = True
except Exception:
    spell_checker = None
    HANSPELL_AVAILABLE = False

try:
    import ahocorasick
    AHO_AVAILABLE = True
except Exception:
    ahocorasick = None
    AHO_AVAILABLE = False

try:
    from opentelemetry import trace
    from opentelemetry.sdk.resources import Resource
    from opentelemetry.sdk.trace import TracerProvider
    from opentelemetry.sdk.trace.export import BatchSpanProcessor
    from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter
    from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
    from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor

    OTEL_AVAILABLE = True
except Exception:
    trace = None
    OTEL_AVAILABLE = False


BASE_DIR = Path(__file__).resolve().parent
DEFAULT_INDEX = "browser_client.html"
DEFAULT_WARMUP_TEXT = "Warm up."
DEFAULT_STT_WARMUP_FRAMES = 3
DEFAULT_STT_WARMUP_SAMPLES = 1600
PERSONA_CHILD = "child"
PERSONA_PARENT = "parent"
TTS_CACHE: "OrderedDict[str, bytes]" = OrderedDict()
KOKORO_PIPELINE = None
KOKORO_LANG = None
KOKORO_LOCK = asyncio.Lock()
DEFAULT_KOKORO_SAMPLE_RATE = 24000
PIPELINE_LOG_LOCK = asyncio.Lock()
SENTENCE_ENDINGS = {".", "!", "?", "...", "\n"}
LEXICON_AUTOMATA: Dict[str, Any] = {}
POSTPROCESS_CACHE: "OrderedDict[str, str]" = OrderedDict()
SPACING_MODEL = None

def get_pipeline_stt_queue_max() -> int:
    raw = get_env_var("PIPELINE_STT_QUEUE_MAX")
    if not raw:
        return 8
    try:
        return max(1, int(raw))
    except ValueError:
        return 8

def get_pipeline_tts_queue_max() -> int:
    raw = get_env_var("PIPELINE_TTS_QUEUE_MAX")
    if not raw:
        return 8
    try:
        return max(1, int(raw))
    except ValueError:
        return 8

def get_pipeline_tts_workers() -> int:
    raw = get_env_var("PIPELINE_TTS_WORKERS")
    if not raw:
        return 1
    try:
        return max(1, int(raw))
    except ValueError:
        return 1

def get_pipeline_min_sentence_chars() -> int:
    raw = get_env_var("PIPELINE_TTS_MIN_CHARS")
    if not raw:
        return 4
    try:
        return max(1, int(raw))
    except ValueError:
        return 4

def get_pipeline_log_path() -> Optional[Path]:
    raw = get_env_var("PIPELINE_LOG_PATH")
    if not raw:
        return None
    path = Path(raw)
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
    except Exception:
        return None
    return path

def preview_text(value: str, limit: int = 120) -> str:
    cleaned = " ".join(value.split())
    if len(cleaned) <= limit:
        return cleaned
    return cleaned[:limit] + "..."

async def log_pipeline_event(event: str, data: Dict[str, Any]) -> None:
    path = get_pipeline_log_path()
    if not path:
        return
    payload = {"ts": datetime.utcnow().isoformat() + "Z", "event": event}
    payload.update(data)
    line = json.dumps(payload, ensure_ascii=False)

    def append_line() -> None:
        with path.open("a", encoding="utf-8") as handle:
            handle.write(line + "\n")

    async with PIPELINE_LOG_LOCK:
        await anyio.to_thread.run_sync(append_line)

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

TRACER = None
HTTPX_INSTRUMENTED = False

def parse_otel_headers(raw: Optional[str]) -> Dict[str, str]:
    if not raw:
        return {}
    headers: Dict[str, str] = {}
    for part in raw.split(","):
        item = part.strip()
        if not item:
            continue
        if "=" not in item:
            continue
        key, value = item.split("=", 1)
        key = key.strip()
        value = value.strip()
        if key and value:
            headers[key] = value
    return headers

def get_otel_endpoint() -> Optional[str]:
    return (
        get_env_var("OTEL_EXPORTER_OTLP_ENDPOINT")
        or get_env_var("PHOENIX_COLLECTOR_ENDPOINT")
        or get_env_var("PHOENIX_ENDPOINT")
    )

def normalize_otel_endpoint(value: str) -> str:
    trimmed = value.strip()
    if trimmed.startswith("http://") or trimmed.startswith("https://"):
        return trimmed
    return "http://" + trimmed

def setup_tracing(app: FastAPI) -> None:
    global TRACER, HTTPX_INSTRUMENTED
    if not OTEL_AVAILABLE:
        return
    endpoint = get_otel_endpoint()
    if not endpoint:
        return
    service_name = get_env_var("OTEL_SERVICE_NAME") or "groo-ai-app"
    headers = parse_otel_headers(get_env_var("OTEL_EXPORTER_OTLP_HEADERS"))
    provider = TracerProvider(resource=Resource.create({"service.name": service_name}))
    exporter = OTLPSpanExporter(endpoint=normalize_otel_endpoint(endpoint), headers=headers or None)
    provider.add_span_processor(BatchSpanProcessor(exporter))
    trace.set_tracer_provider(provider)
    TRACER = trace.get_tracer("ai.app")
    FastAPIInstrumentor.instrument_app(app, tracer_provider=provider)
    if not HTTPX_INSTRUMENTED:
        HTTPXClientInstrumentor().instrument()
        HTTPX_INSTRUMENTED = True

def get_tracer():
    if not OTEL_AVAILABLE:
        return None
    return TRACER or trace.get_tracer("ai.app")

def set_span_attributes(span, attrs: Dict[str, Any]) -> None:
    if not span:
        return
    for key, value in attrs.items():
        if value is None:
            continue
        try:
            span.set_attribute(key, value)
        except Exception:
            continue

def start_span(name: str, attrs: Optional[Dict[str, Any]] = None):
    tracer = get_tracer()
    if not tracer:
        return nullcontext()
    span = tracer.start_as_current_span(name)
    if attrs:
        set_span_attributes(span, attrs)
    return span

def set_span_duration(span, key: str, start_time: float) -> None:
    set_span_attributes(
        span,
        {key: int((time.perf_counter() - start_time) * 1000)},
    )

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


def stt_local_vad_enabled() -> bool:
    flag = os.getenv("STT_LOCAL_VAD", "1").strip().lower()
    return flag not in {"0", "false", "no"}


def stt_pipeline_local_vad_enabled() -> bool:
    # Keep realtime pipeline permissive by default to avoid dropping low-volume speech.
    flag = os.getenv("STT_PIPELINE_LOCAL_VAD", "0").strip().lower()
    return flag not in {"0", "false", "no"}


def get_stt_local_vad_aggressiveness() -> int:
    raw = os.getenv("STT_LOCAL_VAD_AGGR")
    if not raw:
        return 2
    try:
        return min(3, max(0, int(raw)))
    except ValueError:
        return 2


def get_stt_local_vad_frame_ms() -> int:
    raw = os.getenv("STT_LOCAL_VAD_FRAME_MS")
    if not raw:
        return 30
    try:
        return max(10, min(30, int(raw)))
    except ValueError:
        return 30


def stt_batch_preprocess_enabled() -> bool:
    flag = os.getenv("STT_PREPROCESS_BATCH", "1").strip().lower()
    return flag in {"1", "true", "yes"}


def stt_pipeline_batch_preprocess_enabled() -> bool:
    """
    Realtime `/pipeline` should stream frames immediately by default.
    Batch preprocessing can be re-enabled explicitly via env when needed.
    """
    flag = os.getenv("STT_PIPELINE_PREPROCESS_BATCH", "0").strip().lower()
    return flag in {"1", "true", "yes"}


def stt_noise_reduction_enabled() -> bool:
    flag = os.getenv("STT_NOISE_REDUCTION", "1").strip().lower()
    return flag in {"1", "true", "yes"}


def stt_silence_trim_enabled() -> bool:
    flag = os.getenv("STT_SILENCE_TRIM", "1").strip().lower()
    return flag in {"1", "true", "yes"}


def get_stt_noise_reduction_tool() -> str:
    raw = os.getenv("STT_NOISE_REDUCTION_TOOL", "auto").strip().lower()
    if raw in {"auto", "ffmpeg", "sox"}:
        return raw
    return "auto"


def get_stt_sox_profile_path() -> Optional[Path]:
    raw = os.getenv("STT_SOX_NOISE_PROFILE")
    if not raw:
        return None
    path = Path(raw)
    if path.exists():
        return path
    return None


def get_stt_sox_reduction_amount() -> float:
    raw = os.getenv("STT_SOX_NOISE_REDUCTION_AMOUNT")
    if not raw:
        return 0.21
    try:
        return float(raw)
    except ValueError:
        return 0.21


def stt_postprocess_spacing_enabled() -> bool:
    flag = os.getenv("STT_POSTPROCESS_SPACING", "1").strip().lower()
    return flag not in {"0", "false", "no"}


def stt_postprocess_spell_enabled() -> bool:
    flag = os.getenv("STT_POSTPROCESS_SPELL", "1").strip().lower()
    return flag not in {"0", "false", "no"}


def get_stt_silence_min_ms() -> int:
    raw = os.getenv("STT_SILENCE_MIN_MS")
    if not raw:
        return 700
    try:
        return max(200, int(raw))
    except ValueError:
        return 700


def get_stt_silence_keep_ms() -> int:
    raw = os.getenv("STT_SILENCE_KEEP_MS")
    if not raw:
        return 200
    try:
        return max(0, int(raw))
    except ValueError:
        return 200


def get_stt_silence_thresh_db() -> int:
    raw = os.getenv("STT_SILENCE_THRESH_DB")
    if not raw:
        return -32
    try:
        return int(raw)
    except ValueError:
        return -32

def llm_use_api() -> bool:
    flag = (get_env_var("LLM_USE_API") or "1").strip().lower()
    return flag not in {"0", "false", "no"}


def get_llm_url() -> str:
    if llm_use_api():
        return get_llm_api_url()
    return os.getenv("LLM_URL", "http://localhost:8000/v1/chat/completions")


def get_default_model() -> str:
    return os.getenv("LLM_MODEL", "Qwen/Qwen2.5-1.5B-Instruct")


def llm_fallback_enabled() -> bool:
    flag = (get_env_var("LLM_FALLBACK_ENABLED") or "1").strip().lower()
    return flag not in {"0", "false", "no"}


def get_llm_api_model() -> str:
    return (
        get_env_var("LLM_API_MODEL")
        or get_env_var("GMS_LLM_MODEL")
        or "gpt-4o-mini"
    )


def get_llm_api_url() -> str:
    override = normalize_url(get_env_var("GMS_LLM_URL"))
    if override:
        return override
    base = get_gms_base().rstrip("/")
    if "api.openai.com" in base:
        if base.endswith("/v1"):
            return base + "/chat/completions"
        if base.endswith("/v1/chat/completions"):
            return base
        return base + "/chat/completions"
    return base + "/api.openai.com/v1/chat/completions"

def get_llm_timeout() -> float:
    raw = get_env_var("LLM_TIMEOUT")
    if not raw:
        return 180.0
    try:
        return float(raw)
    except ValueError:
        return 180.0


async def post_llm_local(
    body: Dict[str, Any],
    *,
    timeout: Optional[httpx.Timeout] = None,
) -> Optional[httpx.Response]:
    req_body = dict(body)
    headers: Dict[str, str] = {}
    if llm_use_api():
        api_key = get_api_key()
        if not api_key:
            return None
        req_body["model"] = get_llm_api_model()
        headers["Authorization"] = f"Bearer {api_key}"

    req_timeout = timeout or get_llm_timeout()
    try:
        async with httpx.AsyncClient(timeout=req_timeout) as client:
            return await client.post(get_llm_url(), json=req_body, headers=headers or None)
    except Exception:
        return None


async def post_llm_fallback_api(body: Dict[str, Any]) -> Optional[httpx.Response]:
    if llm_use_api():
        return None
    if not llm_fallback_enabled():
        return None
    api_key = get_api_key()
    if not api_key:
        return None
    fallback_body = dict(body)
    fallback_body["model"] = get_llm_api_model()
    fallback_body["stream"] = False
    url = get_llm_api_url()
    headers = {"Authorization": f"Bearer {api_key}"}
    try:
        async with httpx.AsyncClient(timeout=get_llm_timeout()) as client:
            resp = await client.post(url, json=fallback_body, headers=headers)
            return resp
    except Exception:
        return None


def extract_text_from_chat_completion(content: bytes) -> str:
    try:
        payload = json.loads(content.decode("utf-8", errors="ignore"))
    except Exception:
        return ""
    choices = payload.get("choices")
    if not isinstance(choices, list) or not choices:
        return ""
    msg = choices[0].get("message")
    if isinstance(msg, dict):
        text = msg.get("content")
        if isinstance(text, str):
            return text.strip()
    return ""


def build_sse_from_text(text: str) -> bytes:
    payload = {
        "choices": [{"delta": {"content": text}, "index": 0, "finish_reason": None}]
    }
    data = "data: " + json.dumps(payload, ensure_ascii=False) + "\n\n"
    data += "data: [DONE]\n\n"
    return data.encode("utf-8")


def tts_fallback_to_api_enabled() -> bool:
    flag = (get_env_var("TTS_FALLBACK_TO_API") or "1").strip().lower()
    return flag not in {"0", "false", "no"}


def get_tts_api_model() -> str:
    return get_env_var("TTS_API_MODEL") or "gpt-4o-mini-tts"

def get_tts_api_voice() -> str:
    return get_env_var("TTS_API_VOICE") or "alloy"


async def post_tts_api(
    text: str,
    fmt: str,
    voice: Optional[str] = None,
) -> Tuple[int, bytes, str]:
    api_key = get_api_key()
    if not api_key:
        data = json.dumps({"error": "missing API key"}).encode("utf-8")
        return 500, data, "application/json"
    body = {
        "model": get_tts_api_model(),
        "voice": voice or get_tts_api_voice(),
        "input": text,
        "format": fmt,
    }
    url = build_tts_url()
    if not urlparse(url).scheme:
        data = json.dumps({"error": "invalid tts url", "url": url}).encode("utf-8")
        return 500, data, "application/json"
    headers = {"Authorization": f"Bearer {api_key}"}
    async with httpx.AsyncClient(timeout=120.0) as client:
        resp = await client.post(url, json=body, headers=headers)
        if resp.status_code == 404 and get_gms_tts_url() is None:
            base = get_gms_base().rstrip("/")
            alt = base + "/v1/audio/speech"
            if alt != url:
                resp = await client.post(alt, json=body, headers=headers)
        return resp.status_code, resp.content, resp.headers.get(
            "content-type", "audio/mpeg"
        )

def get_tts_cache_dir() -> Optional[Path]:
    value = get_env_var("TTS_CACHE_DIR")
    if not value:
        return None
    path = Path(value)
    try:
        path.mkdir(parents=True, exist_ok=True)
    except Exception:
        return None
    return path

def get_tts_cache_max() -> int:
    raw = get_env_var("TTS_CACHE_MAX")
    if not raw:
        return 64
    try:
        return max(1, int(raw))
    except ValueError:
        return 64

def make_tts_cache_key(
    provider: str,
    text: str,
    model: str,
    voice: str,
    fmt: str,
    reference_id: Optional[str],
    seed: Optional[int],
) -> str:
    raw = json.dumps(
        {
            "provider": provider,
            "text": text,
            "model": model,
            "voice": voice,
            "format": fmt,
            "reference_id": reference_id,
            "seed": seed,
        },
        ensure_ascii=False,
        sort_keys=True,
    )
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()

def get_tts_cache_path(key: str, fmt: str) -> Optional[Path]:
    cache_dir = get_tts_cache_dir()
    if not cache_dir:
        return None
    ext = "wav" if fmt.lower() == "wav" else "mp3"
    return cache_dir / f"{key}.{ext}"

def tts_cache_get(key: str, fmt: str) -> Optional[bytes]:
    if key in TTS_CACHE:
        TTS_CACHE.move_to_end(key)
        return TTS_CACHE[key]
    path = get_tts_cache_path(key, fmt)
    if path and path.exists():
        try:
            data = path.read_bytes()
        except Exception:
            return None
        TTS_CACHE[key] = data
        return data
    return None

def tts_cache_put(key: str, fmt: str, data: bytes) -> None:
    if not data:
        return
    TTS_CACHE[key] = data
    TTS_CACHE.move_to_end(key)
    max_items = get_tts_cache_max()
    while len(TTS_CACHE) > max_items:
        TTS_CACHE.popitem(last=False)
    path = get_tts_cache_path(key, fmt)
    if path:
        try:
            path.write_bytes(data)
        except Exception:
            pass

def log_tts_cache(
    event: str,
    *,
    provider: str,
    fmt: str,
    voice: str,
    model: str,
    reference_id: Optional[str],
    seed: Optional[int],
    text: str,
    key: str,
) -> None:
    preview = " ".join(text.split())[:48]
    ref = reference_id or "-"
    seed_text = str(seed) if seed is not None else "-"
    print(
        f"[TTS cache:{event}] provider={provider} fmt={fmt} model={model} voice={voice} "
        f"ref={ref} seed={seed_text} len={len(text)} key={key[:10]} preview={preview}"
    )

def log_tts_bad_request(reason: str, preview: str = "", keys: Optional[str] = None) -> None:
    cleaned = " ".join(preview.split())
    if len(cleaned) > 160:
        cleaned = cleaned[:160] + "..."
    detail = f" preview={cleaned}" if cleaned else ""
    key_info = f" keys={keys}" if keys else ""
    print(f"[TTS bad request] reason={reason}{key_info}{detail}")

def get_persona(payload: Dict[str, Any]) -> str:
    raw = payload.get("persona") or payload.get("mode") or payload.get("profile")
    if not isinstance(raw, str):
        return PERSONA_PARENT
    value = raw.strip().lower()
    return PERSONA_CHILD if value == PERSONA_CHILD else PERSONA_PARENT

def load_lexicon(path: Path) -> Dict[str, str]:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return {}
    if isinstance(data, dict):
        return {str(k): str(v) for k, v in data.items() if str(k).strip()}
    return {}

def get_lexicon(persona: str) -> Dict[str, str]:
    env_key = "LEXICON_CHILD_PATH" if persona == PERSONA_CHILD else "LEXICON_PARENT_PATH"
    env_path = get_env_var(env_key)
    if env_path:
        path = Path(env_path)
        if path.exists():
            return load_lexicon(path)
    default_name = "lexicon_child.json" if persona == PERSONA_CHILD else "lexicon_parent.json"
    default_path = BASE_DIR / default_name
    if default_path.exists():
        return load_lexicon(default_path)
    return {}

def apply_lexicon(text: str, lexicon: Dict[str, str]) -> str:
    if not text or not lexicon:
        return text
    if not AHO_AVAILABLE:
        keys = sorted(lexicon.keys(), key=len, reverse=True)
        for key in keys:
            text = text.replace(key, lexicon[key])
        return text
    cache_key = hashlib.sha256(
        json.dumps(lexicon, sort_keys=True, ensure_ascii=True).encode("utf-8")
    ).hexdigest()
    automaton = LEXICON_AUTOMATA.get(cache_key)
    if automaton is None:
        automaton = ahocorasick.Automaton()
        for src, dst in lexicon.items():
            if not src:
                continue
            automaton.add_word(src, (src, dst))
        automaton.make_automaton()
        LEXICON_AUTOMATA[cache_key] = automaton
    matches: List[Tuple[int, int, str, int]] = []
    for end_index, (src, dst) in automaton.iter(text):
        start_index = end_index - len(src) + 1
        matches.append((start_index, end_index + 1, dst, len(src)))
    if not matches:
        return text
    matches.sort(key=lambda item: (item[0], -item[3]))
    output: List[str] = []
    last = 0
    for start, end, replacement, _ in matches:
        if start < last:
            continue
        output.append(text[last:start])
        output.append(replacement)
        last = end
    output.append(text[last:])
    return "".join(output)


def get_spacing_model():
    global SPACING_MODEL
    if not SPACING_AVAILABLE:
        return None
    if SPACING_MODEL is None:
        try:
            SPACING_MODEL = Spacing()
        except Exception:
            SPACING_MODEL = None
    return SPACING_MODEL


def apply_spacing(text: str) -> str:
    if not text or not SPACING_AVAILABLE or not stt_postprocess_spacing_enabled():
        return text
    model = get_spacing_model()
    if model is None:
        return text
    try:
        return model(text)
    except Exception:
        return text


def apply_spellcheck(text: str) -> str:
    if not text or not HANSPELL_AVAILABLE or not stt_postprocess_spell_enabled():
        return text
    try:
        result = spell_checker.check(text)
        return result.checked
    except Exception:
        return text


def postprocess_text(text: str, persona: str) -> str:
    if not text:
        return text
    cache_key = f"{persona}:{text}"
    if cache_key in POSTPROCESS_CACHE:
        POSTPROCESS_CACHE.move_to_end(cache_key)
        return POSTPROCESS_CACHE[cache_key]
    result = text
    lexicon = get_lexicon(persona)
    if lexicon:
        result = apply_lexicon(result, lexicon)
    result = apply_spacing(result)
    result = apply_spellcheck(result)
    POSTPROCESS_CACHE[cache_key] = result
    if len(POSTPROCESS_CACHE) > 256:
        POSTPROCESS_CACHE.popitem(last=False)
    return result


def iter_chunks(data: bytes, chunk_size: int = 16384) -> List[bytes]:
    if not data:
        return []
    return [data[i : i + chunk_size] for i in range(0, len(data), chunk_size)]

def float32_to_int16_bytes(raw: bytes) -> bytes:
    try:
        import numpy as np
    except Exception:
        return raw
    if not raw:
        return raw
    floats = np.frombuffer(raw, dtype=np.float32)
    floats = np.clip(floats, -1.0, 1.0)
    ints = (floats * 32767.0).astype(np.int16)
    return ints.tobytes()


def int16_bytes_to_float32_bytes(raw: bytes) -> bytes:
    try:
        import numpy as np
    except Exception:
        return raw
    if not raw:
        return raw
    ints = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
    floats = ints / 32767.0
    return floats.astype(np.float32).tobytes()


class LocalVadGate:
    def __init__(self, sample_rate: int = 16000, frame_ms: int = 30, aggressiveness: int = 2):
        self.sample_rate = sample_rate
        self.frame_bytes = int(sample_rate * frame_ms / 1000) * 2
        self.buffer = bytearray()
        self.vad = webrtcvad.Vad(aggressiveness)

    def has_speech(self, float32_bytes: bytes) -> bool:
        if not float32_bytes:
            return False
        pcm = float32_to_int16_bytes(float32_bytes)
        self.buffer.extend(pcm)
        speech = False
        while len(self.buffer) >= self.frame_bytes:
            frame = bytes(self.buffer[: self.frame_bytes])
            del self.buffer[: self.frame_bytes]
            if self.vad.is_speech(frame, self.sample_rate):
                speech = True
        return speech


def run_ffmpeg_noise_reduction(audio: "AudioSegment") -> Optional["AudioSegment"]:
    ffmpeg_path = shutil.which("ffmpeg")
    if not ffmpeg_path:
        return None
    with tempfile.TemporaryDirectory() as temp_dir:
        in_path = Path(temp_dir) / "in.wav"
        out_path = Path(temp_dir) / "out.wav"
        audio.export(in_path, format="wav")
        cmd = [
            ffmpeg_path,
            "-y",
            "-i",
            str(in_path),
            "-af",
            "afftdn",
            str(out_path),
        ]
        try:
            subprocess.run(
                cmd,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=True,
            )
            return AudioSegment.from_wav(out_path)
        except Exception:
            return None


def run_sox_noise_reduction(audio: "AudioSegment") -> Optional["AudioSegment"]:
    sox_path = shutil.which("sox")
    if not sox_path:
        return None
    profile_path = get_stt_sox_profile_path()
    if not profile_path:
        return None
    amount = get_stt_sox_reduction_amount()
    with tempfile.TemporaryDirectory() as temp_dir:
        in_path = Path(temp_dir) / "in.wav"
        out_path = Path(temp_dir) / "out.wav"
        audio.export(in_path, format="wav")
        cmd = [
            sox_path,
            str(in_path),
            str(out_path),
            "noisered",
            str(profile_path),
            str(amount),
        ]
        try:
            subprocess.run(
                cmd,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                check=True,
            )
            return AudioSegment.from_wav(out_path)
        except Exception:
            return None


def preprocess_audio_bytes(raw: bytes, sample_rate: int = 16000) -> bytes:
    if not raw:
        return raw
    if not (PYDUB_AVAILABLE or stt_noise_reduction_enabled()):
        return raw
    pcm = float32_to_int16_bytes(raw)
    if not PYDUB_AVAILABLE:
        return raw
    audio = AudioSegment(
        data=pcm,
        sample_width=2,
        frame_rate=sample_rate,
        channels=1,
    )
    if stt_noise_reduction_enabled():
        tool = get_stt_noise_reduction_tool()
        applied = False
        if tool in {"auto", "ffmpeg"}:
            processed = run_ffmpeg_noise_reduction(audio)
            if processed is not None:
                audio = processed
                applied = True
            if tool == "ffmpeg":
                applied = True
        if not applied and tool in {"auto", "sox"}:
            processed = run_sox_noise_reduction(audio)
            if processed is not None:
                audio = processed
    if stt_silence_trim_enabled() and detect_nonsilent:
        silence_thresh = max(get_stt_silence_thresh_db(), int(audio.dBFS - 16))
        nonsilent = detect_nonsilent(
            audio,
            min_silence_len=get_stt_silence_min_ms(),
            silence_thresh=silence_thresh,
        )
        if nonsilent:
            start = max(0, nonsilent[0][0] - get_stt_silence_keep_ms())
            end = min(len(audio), nonsilent[-1][1] + get_stt_silence_keep_ms())
            audio = audio[start:end]
    return int16_bytes_to_float32_bytes(audio.raw_data)

def get_system_prompt(persona: str) -> str:
    if persona == PERSONA_CHILD:
        team_prompt = get_env_var("SYSTEM_PROMPT_CHILD") or ""
        base = DEFAULT_SYSTEM_PROMPT_CHILD
    else:
        team_prompt = (
            get_env_var("SYSTEM_PROMPT_PARENT")
            or get_env_var("SYSTEM_PROMPT")
            or ""
        )
        base = DEFAULT_SYSTEM_PROMPT_PARENT

    # Keep hard constraints first, then append team prompt as additive policy.
    if team_prompt.strip():
        return f"{base}\n추가 정책: {team_prompt.strip()}"
    return base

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

def get_kokoro_voice() -> str:
    return get_env_var("KOKORO_VOICE") or "af_heart"

def get_kokoro_lang(voice: Optional[str]) -> str:
    env = get_env_var("KOKORO_LANG")
    if env:
        return env.strip().lower()
    if voice:
        return voice.strip().lower()[:1] or "a"
    return "a"

def get_kokoro_repo() -> str:
    return get_env_var("KOKORO_REPO") or "hexgrad/Kokoro-82M"

async def get_kokoro_pipeline(lang_code: str):
    global KOKORO_PIPELINE, KOKORO_LANG
    if KOKORO_PIPELINE is not None and KOKORO_LANG == lang_code:
        return KOKORO_PIPELINE
    async with KOKORO_LOCK:
        if KOKORO_PIPELINE is not None and KOKORO_LANG == lang_code:
            return KOKORO_PIPELINE
        from kokoro import KPipeline

        try:
            KOKORO_PIPELINE = KPipeline(lang_code=lang_code, repo_id=get_kokoro_repo())
        except TypeError:
            KOKORO_PIPELINE = KPipeline(lang_code=lang_code)
        KOKORO_LANG = lang_code
        return KOKORO_PIPELINE

def kokoro_synthesize_text(pipeline, text: str, voice: str):
    import numpy as np

    chunks = []
    for _, _, audio in pipeline(text, voice=voice):
        if audio is None:
            continue
        chunks.append(audio)
    if not chunks:
        return np.array([], dtype=np.float32)
    return np.concatenate(chunks)

def kokoro_encode_wav(audio, sample_rate: int) -> bytes:
    import soundfile as sf

    buffer = io.BytesIO()
    sf.write(buffer, audio, sample_rate, format="WAV")
    return buffer.getvalue()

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


DEFAULT_SYSTEM_PROMPT_PARENT = (
    "당신은 부모 상담 대화 도우미입니다. "
    "항상 한국어로 답하고, 따뜻한 공감 한 문장과 실천 가능한 제안 한 문장을 말하세요. "
    "길이는 1~2문장으로 짧게 유지하고, 목록/이모지/따옴표/마크다운은 사용하지 마세요. "
    "의학적 진단이나 법률 판단은 하지 말고, 위험 신호가 있으면 전문기관 상담을 권유하세요."
)

DEFAULT_SYSTEM_PROMPT_CHILD = (
    "당신은 아이와 대화하는 친절한 친구형 상담 도우미입니다. "
    "항상 한국어로, 쉬운 단어와 짧은 문장으로 말하세요. "
    "아이의 감정을 먼저 인정하고, 부담 없는 질문을 최대 1개만 하세요. "
    "목록/이모지/따옴표/마크다운은 사용하지 마세요."
)

app = FastAPI()
app.mount("/static", StaticFiles(directory=str(BASE_DIR)), name="static")
setup_tracing(app)

def tts_warmup_enabled() -> bool:
    flag = os.getenv("TTS_WARMUP", "1").strip().lower()
    return flag not in {"0", "false", "no"}

async def warmup_tts() -> None:
    if not tts_warmup_enabled():
        return
    provider = get_tts_provider()
    if provider == "kokoro":
        voice = get_kokoro_voice()
        lang_code = get_kokoro_lang(voice)
        try:
            pipeline = await get_kokoro_pipeline(lang_code)
            await anyio.to_thread.run_sync(
                kokoro_synthesize_text, pipeline, DEFAULT_WARMUP_TEXT, voice
            )
        except Exception:
            pass
        return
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


def extract_sentences(buffer: str) -> Tuple[List[str], str]:
    if not buffer:
        return [], ""
    sentences: List[str] = []
    start = 0
    for idx, ch in enumerate(buffer):
        if ch in SENTENCE_ENDINGS:
            sentence = buffer[start : idx + 1].strip()
            if sentence:
                sentences.append(sentence)
            start = idx + 1
    remainder = buffer[start:]
    return sentences, remainder


async def stream_llm_sentences(
    text: str,
    persona: str,
    payload: Optional[Dict[str, Any]] = None,
    session_id: Optional[str] = None,
) -> AsyncIterator[str]:
    lexicon = get_lexicon(persona)
    if lexicon:
        text = apply_lexicon(text, lexicon)
    system_prompt = get_system_prompt(persona)
    model = (payload or {}).get("model") or get_default_model()
    body = {
        "model": model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": text},
        ],
        "temperature": (payload or {}).get("temperature", 0.7),
        "max_tokens": (payload or {}).get("max_tokens", 256),
        "stream": True,
    }

    timeout = httpx.Timeout(get_llm_timeout(), read=None)
    buffer = ""
    text_buffer = ""
    min_chars = get_pipeline_min_sentence_chars()
    start_time = time.perf_counter()
    sentence_count = 0
    first_sentence_ms: Optional[int] = None
    span_attrs = {
        "ai.pipeline": "llm",
        "llm.model": model,
        "llm.stream": True,
        "llm.input_length": len(text),
        "session.id": session_id,
    }
    with start_span("llm.stream", span_attrs) as span:
        try:
            local_ok = False
            try:
                async with httpx.AsyncClient(timeout=timeout) as client:
                    async with client.stream("POST", get_llm_url(), json=body) as resp:
                        if resp.status_code == 200:
                            local_ok = True
                            async for chunk in resp.aiter_text():
                                if not chunk:
                                    continue
                                buffer += chunk
                                while "\n\n" in buffer:
                                    event, buffer = buffer.split("\n\n", 1)
                                    for line in event.splitlines():
                                        if not line.startswith("data:"):
                                            continue
                                        data = line[len("data:") :].strip()
                                        if not data:
                                            continue
                                        if data == "[DONE]":
                                            buffer = ""
                                            break
                                        try:
                                            payload = json.loads(data)
                                        except Exception:
                                            continue
                                        choices = payload.get("choices") or []
                                        if not choices:
                                            continue
                                        delta = choices[0].get("delta") or {}
                                        piece = delta.get("content")
                                        if not piece:
                                            continue
                                        text_buffer += piece
                                        sentences, remainder = extract_sentences(text_buffer)
                                        text_buffer = remainder
                                        for sentence in sentences:
                                            if len(sentence) < min_chars:
                                                text_buffer = sentence + text_buffer
                                                continue
                                            if first_sentence_ms is None:
                                                first_sentence_ms = int((time.perf_counter() - start_time) * 1000)
                                                set_span_attributes(span, {"llm.first_sentence_ms": first_sentence_ms})
                                            sentence_count += 1
                                            yield sentence
                        else:
                            _ = await resp.aread()
                            set_span_attributes(span, {"llm.status_code": resp.status_code})
            except Exception:
                local_ok = False

            if local_ok:
                if text_buffer.strip():
                    if first_sentence_ms is None:
                        first_sentence_ms = int((time.perf_counter() - start_time) * 1000)
                        set_span_attributes(span, {"llm.first_sentence_ms": first_sentence_ms})
                    sentence_count += 1
                    yield text_buffer.strip()
            else:
                fallback_resp = await post_llm_fallback_api(body)
                if fallback_resp and fallback_resp.status_code == 200:
                    fallback_text = extract_text_from_chat_completion(fallback_resp.content)
                    if fallback_text:
                        if first_sentence_ms is None:
                            first_sentence_ms = int((time.perf_counter() - start_time) * 1000)
                            set_span_attributes(
                                span,
                                {
                                    "llm.first_sentence_ms": first_sentence_ms,
                                    "llm.fallback": "gms_api",
                                },
                            )
                        sentence_count += 1
                        yield fallback_text
        except Exception as exc:
            if span:
                try:
                    span.record_exception(exc)
                except Exception:
                    pass
            return
        finally:
            total_ms = int((time.perf_counter() - start_time) * 1000)
            set_span_attributes(span, {"llm.sentences": sentence_count, "llm.total_ms": total_ms})


async def generate_tts_response(
    text: str,
    fmt_override: Optional[str] = None,
    payload: Optional[Dict[str, Any]] = None,
    session_id: Optional[str] = None,
) -> Tuple[int, bytes, str]:
    provider = get_tts_provider()
    fmt = fmt_override or (payload or {}).get("format") or get_tts_format()
    if provider == "kokoro":
        fmt = "wav"
    voice = (payload or {}).get("voice") or (
        get_kokoro_voice() if provider == "kokoro" else get_tts_voice()
    )
    model = (payload or {}).get("model") or (
        get_kokoro_repo() if provider == "kokoro" else get_tts_model()
    )
    reference_id = (payload or {}).get("voice") or get_tts_reference_id() or None
    if provider == "kokoro":
        reference_id = None
    if provider == "fish" and not reference_id:
        voice_env = get_tts_voice()
        if voice_env and voice_env != "alloy":
            reference_id = voice_env
    seed = get_tts_seed()
    cache_key = make_tts_cache_key(
        provider=provider,
        text=text,
        model=model,
        voice=voice,
        fmt=fmt,
        reference_id=reference_id,
        seed=seed,
    )
    start_time = time.perf_counter()
    span_attrs = {
        "ai.pipeline": "tts",
        "tts.provider": provider,
        "tts.model": model,
        "tts.voice": voice,
        "tts.format": fmt,
        "tts.input_length": len(text),
        "tts.reference_id": reference_id,
        "session.id": session_id,
    }
    with start_span("tts.synthesize", span_attrs) as span:
        cached = tts_cache_get(cache_key, fmt)
        if cached:
            log_tts_cache(
                "hit",
                provider=provider,
                fmt=fmt,
                voice=voice,
                model=model,
                reference_id=reference_id,
                seed=seed,
                text=text,
                key=cache_key,
            )
            media_type = "audio/wav" if fmt.lower() == "wav" else "audio/mpeg"
            set_span_attributes(
                span,
                {
                    "tts.cache_hit": True,
                    "tts.status_code": 200,
                    "tts.bytes": len(cached),
                },
            )
            set_span_duration(span, "tts.total_ms", start_time)
            return 200, cached, media_type
        log_tts_cache(
            "miss",
            provider=provider,
            fmt=fmt,
            voice=voice,
            model=model,
            reference_id=reference_id,
            seed=seed,
            text=text,
            key=cache_key,
        )
        if provider == "kokoro":
            lang_code = get_kokoro_lang(voice)
            pipeline = await get_kokoro_pipeline(lang_code)
            audio = await anyio.to_thread.run_sync(
                kokoro_synthesize_text, pipeline, text, voice
            )
            data = kokoro_encode_wav(audio, DEFAULT_KOKORO_SAMPLE_RATE)
            if data:
                tts_cache_put(cache_key, fmt, data)
                log_tts_cache(
                    "put",
                    provider=provider,
                    fmt=fmt,
                    voice=voice,
                    model=model,
                    reference_id=None,
                    seed=seed,
                    text=text,
                    key=cache_key,
                )
            set_span_attributes(
                span,
                {
                    "tts.status_code": 200,
                    "tts.bytes": len(data),
                },
            )
            set_span_duration(span, "tts.total_ms", start_time)
            return 200, data, "audio/wav"
        if provider == "fish":
            url = get_fish_tts_url()
            if not urlparse(url).scheme:
                data = json.dumps({"error": "invalid fish tts url", "url": url}).encode("utf-8")
                set_span_attributes(span, {"tts.status_code": 500})
                set_span_duration(span, "tts.total_ms", start_time)
                return 500, data, "application/json"
            body = {"text": text, "format": fmt}
            if reference_id:
                body["reference_id"] = reference_id
                body["use_memory_cache"] = get_fish_use_memory_cache()
            if seed is not None:
                body["seed"] = seed
            fish_status = 500
            fish_bytes = 0
            fish_media_type = "application/json"
            fish_content = b""
            try:
                async with httpx.AsyncClient(timeout=120.0) as client:
                    resp = await client.post(url, json=body)
                    fish_status = resp.status_code
                    fish_content = resp.content
                    fish_media_type = resp.headers.get("content-type", "audio/wav")
                    fish_bytes = len(resp.content)
            except Exception as exc:
                fish_content = json.dumps({"error": f"fish request failed: {exc}"}).encode("utf-8")
                fish_media_type = "application/json"

            if fish_status == 200:
                tts_cache_put(cache_key, fmt, fish_content)
                log_tts_cache(
                    "put",
                    provider=provider,
                    fmt=fmt,
                    voice=voice,
                    model=model,
                    reference_id=reference_id,
                    seed=seed,
                    text=text,
                    key=cache_key,
                )
                set_span_attributes(
                    span,
                    {
                        "tts.status_code": fish_status,
                        "tts.bytes": fish_bytes,
                    },
                )
                set_span_duration(span, "tts.total_ms", start_time)
                return fish_status, fish_content, fish_media_type

            if tts_fallback_to_api_enabled():
                api_status, api_data, api_media_type = await post_tts_api(
                    text=text,
                    fmt=fmt,
                    voice=get_tts_api_voice(),
                )
                if api_status == 200:
                    tts_cache_put(cache_key, fmt, api_data)
                    log_tts_cache(
                        "put",
                        provider=f"{provider}->api",
                        fmt=fmt,
                        voice=get_tts_api_voice(),
                        model=get_tts_api_model(),
                        reference_id=reference_id,
                        seed=seed,
                        text=text,
                        key=cache_key,
                    )
                set_span_attributes(
                    span,
                    {
                        "tts.status_code": api_status,
                        "tts.bytes": len(api_data),
                        "tts.fallback": "api",
                        "tts.fish_status_code": fish_status,
                    },
                )
                set_span_duration(span, "tts.total_ms", start_time)
                return api_status, api_data, api_media_type

            set_span_attributes(
                span,
                {
                    "tts.status_code": fish_status,
                    "tts.bytes": fish_bytes,
                },
            )
            set_span_duration(span, "tts.total_ms", start_time)
            return fish_status, fish_content, fish_media_type

        api_key = get_api_key()
        if not api_key:
            data = json.dumps({"error": "missing API key"}).encode("utf-8")
            set_span_attributes(span, {"tts.status_code": 500})
            set_span_duration(span, "tts.total_ms", start_time)
            return 500, data, "application/json"
        status_code, content, media_type = await post_tts_api(
            text=text,
            fmt=fmt,
            voice=get_tts_api_voice() if provider == "api" else voice,
        )
        if status_code == 200:
            tts_cache_put(cache_key, fmt, content)
            log_tts_cache(
                "put",
                provider=provider,
                fmt=fmt,
                voice=get_tts_api_voice() if provider == "api" else voice,
                model=get_tts_api_model(),
                reference_id=reference_id,
                seed=seed,
                text=text,
                key=cache_key,
            )
        set_span_attributes(
            span,
            {
                "tts.status_code": status_code,
                "tts.bytes": len(content),
            },
        )
        set_span_duration(span, "tts.total_ms", start_time)
        return status_code, content, media_type


@app.get("/")
@app.get(f"/{DEFAULT_INDEX}")
def index() -> FileResponse:
    return FileResponse(str(BASE_DIR / DEFAULT_INDEX))


@app.get("/health")
@app.get("/ai/health")
def health() -> Dict[str, Any]:
    return {"ok": True}

@app.get("/tts-info")
@app.get("/ai/tts-info")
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
@app.websocket("/ai/ws")
async def ws_proxy(websocket: WebSocket) -> None:
    await websocket.accept()
    target_ws = get_target_ws()
    first_options = True
    persona = PERSONA_PARENT
    local_vad = (
        LocalVadGate(sample_rate=16000, frame_ms=get_stt_local_vad_frame_ms(), aggressiveness=get_stt_local_vad_aggressiveness())
        if VAD_AVAILABLE and stt_local_vad_enabled()
        else None
    )
    batch_enabled = stt_batch_preprocess_enabled() and (stt_noise_reduction_enabled() or stt_silence_trim_enabled())
    batch_buffer = bytearray()

    async with websockets.connect(target_ws, max_size=None) as upstream:
        async def client_to_upstream() -> None:
            nonlocal first_options, persona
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
                                    persona = get_persona(options)
                                    if persona == PERSONA_CHILD:
                                        # Child speech is often softer/faster: keep STT thresholds more permissive.
                                        options["no_speech_thresh"] = 0.7
                                        options["same_output_threshold"] = 6
                                    else:
                                        options["no_speech_thresh"] = 0.6
                                        options["same_output_threshold"] = 5
                                    options["model"] = get_stt_model()
                                    text = json.dumps(options)
                            except Exception:
                                pass
                            first_options = False
                        await upstream.send(text)
                    elif message.get("bytes") is not None:
                        data = message["bytes"]
                        if data == b"END_OF_AUDIO":
                            if batch_enabled and batch_buffer:
                                processed = preprocess_audio_bytes(bytes(batch_buffer), sample_rate=16000)
                                for chunk in iter_chunks(processed):
                                    await upstream.send(chunk)
                                batch_buffer.clear()
                            await upstream.send(b"END_OF_AUDIO")
                            continue
                        if batch_enabled:
                            batch_buffer.extend(data)
                            continue
                        if local_vad and not local_vad.has_speech(data):
                            continue
                        await upstream.send(data)
            except WebSocketDisconnect:
                await upstream.close()

        async def upstream_to_client() -> None:
            try:
                async for message in upstream:
                    if isinstance(message, str):
                        try:
                            payload = json.loads(message)
                        except Exception:
                            await websocket.send_text(message)
                            continue
                        if isinstance(payload, dict) and isinstance(payload.get("segments"), list):
                            for seg in payload["segments"]:
                                if not isinstance(seg, dict):
                                    continue
                                if not seg.get("text"):
                                    continue
                                if seg.get("completed"):
                                    seg["text"] = postprocess_text(str(seg["text"]), persona)
                            await websocket.send_text(json.dumps(payload, ensure_ascii=False))
                            continue
                        if isinstance(payload, dict) and payload.get("type") == "stt_final" and payload.get("text"):
                            payload["text"] = postprocess_text(str(payload["text"]), persona)
                            await websocket.send_text(json.dumps(payload, ensure_ascii=False))
                            continue
                        await websocket.send_text(message)
                    else:
                        await websocket.send_bytes(message)
            except Exception:
                pass

        async with anyio.create_task_group() as tg:
            tg.start_soon(client_to_upstream)
            tg.start_soon(upstream_to_client)


@app.websocket("/pipeline")
@app.websocket("/ai/pipeline")
async def ws_pipeline(websocket: WebSocket) -> None:
    await websocket.accept()
    target_ws = get_target_ws()
    persona = PERSONA_PARENT
    stt_queue: asyncio.Queue[str] = asyncio.Queue(maxsize=get_pipeline_stt_queue_max())
    tts_queue: asyncio.Queue[str] = asyncio.Queue(maxsize=get_pipeline_tts_queue_max())
    last_completed = ""
    demo_turn = 0
    session_id = uuid.uuid4().hex
    local_vad = (
        LocalVadGate(
            sample_rate=16000,
            frame_ms=get_stt_local_vad_frame_ms(),
            aggressiveness=get_stt_local_vad_aggressiveness(),
        )
        if VAD_AVAILABLE and stt_pipeline_local_vad_enabled()
        else None
    )
    batch_enabled = stt_pipeline_batch_preprocess_enabled() and (
        stt_noise_reduction_enabled() or stt_silence_trim_enabled()
    )
    batch_buffer = bytearray()
    await log_pipeline_event(
        "pipeline_open",
        {"target_ws": target_ws, "session_id": session_id},
    )

    async with websockets.connect(target_ws, max_size=None) as upstream:
        async def client_to_upstream(cancel_scope: anyio.CancelScope) -> None:
            nonlocal persona
            first_options = True
            try:
                while True:
                    message = await websocket.receive()
                    msg_type = message.get("type")
                    if msg_type == "websocket.disconnect":
                        await upstream.close()
                        cancel_scope.cancel()
                        break
                    if msg_type != "websocket.receive":
                        continue
                    if message.get("text") is not None:
                        text = message["text"]
                        try:
                            payload = json.loads(text)
                        except Exception:
                            payload = None
                        if isinstance(payload, dict):
                            persona = get_persona(payload)
                            await log_pipeline_event("pipeline_persona", {"persona": persona})
                            if payload.get("type") == "text":
                                direct_text = str(payload.get("text") or "").strip()
                                if direct_text:
                                    await log_pipeline_event(
                                        "pipeline_text_input",
                                        {
                                            "length": len(direct_text),
                                            "preview": preview_text(direct_text),
                                        },
                                    )
                                    await stt_queue.put(direct_text)
                                continue
                            if first_options:
                                try:
                                    options = payload
                                    if persona == PERSONA_CHILD:
                                        # Child speech is often softer/faster: keep STT thresholds more permissive.
                                        options["no_speech_thresh"] = 0.7
                                        options["same_output_threshold"] = 6
                                    else:
                                        options["no_speech_thresh"] = 0.6
                                        options["same_output_threshold"] = 5
                                    options["model"] = get_stt_model()
                                    text = json.dumps(options)
                                except Exception:
                                    pass
                                first_options = False
                        await upstream.send(text)
                    elif message.get("bytes") is not None:
                        data = message["bytes"]
                        if data == b"END_OF_AUDIO":
                            if batch_enabled and batch_buffer:
                                processed = preprocess_audio_bytes(bytes(batch_buffer), sample_rate=16000)
                                for chunk in iter_chunks(processed):
                                    await upstream.send(chunk)
                                batch_buffer.clear()
                            await upstream.send(b"END_OF_AUDIO")
                            continue
                        if batch_enabled:
                            batch_buffer.extend(data)
                            continue
                        if local_vad and not local_vad.has_speech(data):
                            continue
                        await upstream.send(data)
            except WebSocketDisconnect:
                await upstream.close()
                cancel_scope.cancel()
            except Exception:
                await upstream.close()
                cancel_scope.cancel()

        async def upstream_to_stt_queue(cancel_scope: anyio.CancelScope) -> None:
            nonlocal last_completed
            try:
                async for message in upstream:
                    if not isinstance(message, str):
                        continue
                    try:
                        payload = json.loads(message)
                    except Exception:
                        continue
                    if isinstance(payload, dict):
                        if payload.get("message"):
                            await websocket.send_text(
                                json.dumps(
                                    {
                                        "type": "stt_status",
                                        "message": payload.get("message"),
                                    },
                                    ensure_ascii=False,
                                )
                            )
                            await log_pipeline_event(
                                "pipeline_stt_status",
                                {"message": payload.get("message")},
                            )
                        segments = payload.get("segments")
                        if isinstance(segments, list):
                            for seg in segments:
                                if not isinstance(seg, dict):
                                    continue
                                if not seg.get("text"):
                                    continue
                                if seg.get("completed"):
                                    seg["text"] = postprocess_text(str(seg["text"]), persona)
                            await websocket.send_text(
                                json.dumps({"segments": segments}, ensure_ascii=False)
                            )
                            for seg in segments:
                                if not isinstance(seg, dict):
                                    continue
                                if not seg.get("completed"):
                                    continue
                                text = str(seg.get("text") or "").strip()
                                if not text or text == last_completed:
                                    continue
                                processed = postprocess_text(text, persona)
                                last_completed = processed
                                with start_span(
                                    "stt.final",
                                    {
                                        "ai.pipeline": "stt",
                                        "stt.text_length": len(processed),
                                        "persona": persona,
                                        "session.id": session_id,
                                    },
                                ):
                                    pass
                                await stt_queue.put(processed)
                                await websocket.send_text(
                                    json.dumps({"type": "stt_final", "text": processed}, ensure_ascii=False)
                                )
                                await log_pipeline_event(
                                    "pipeline_stt_final",
                                    {
                                        "length": len(processed),
                                        "preview": preview_text(processed),
                                    },
                                )
            except Exception:
                cancel_scope.cancel()

        async def llm_worker(cancel_scope: anyio.CancelScope) -> None:
            nonlocal demo_turn
            try:
                while True:
                    text = await stt_queue.get()
                    try:
                        demo_turn += 1
                        async for sentence in stream_llm_sentences(
                            text,
                            persona,
                            payload={"demo_turn": demo_turn},
                            session_id=session_id,
                        ):
                            await tts_queue.put(sentence)
                            await websocket.send_text(
                                json.dumps(
                                    {"type": "llm_sentence", "text": sentence},
                                    ensure_ascii=False,
                                )
                            )
                            await log_pipeline_event(
                                "pipeline_llm_sentence",
                                {
                                    "length": len(sentence),
                                    "preview": preview_text(sentence),
                                },
                            )
                    finally:
                        stt_queue.task_done()
            except Exception:
                cancel_scope.cancel()

        async def tts_worker(cancel_scope: anyio.CancelScope) -> None:
            try:
                while True:
                    sentence = await tts_queue.get()
                    try:
                        status_code, data, media_type = await generate_tts_response(
                            sentence, session_id=session_id
                        )
                        if status_code == 200:
                            await websocket.send_bytes(data)
                            await log_pipeline_event(
                                "pipeline_tts_audio",
                                {"bytes": len(data), "format": media_type},
                            )
                        else:
                            await websocket.send_text(
                                json.dumps(
                                    {
                                        "type": "tts_error",
                                        "status": status_code,
                                        "message": data.decode("utf-8", errors="ignore"),
                                    },
                                    ensure_ascii=False,
                                )
                            )
                            await log_pipeline_event(
                                "pipeline_tts_error",
                                {"status": status_code},
                            )
                    finally:
                        tts_queue.task_done()
            except Exception:
                cancel_scope.cancel()

        async with anyio.create_task_group() as tg:
            cancel_scope = tg.cancel_scope
            tg.start_soon(client_to_upstream, cancel_scope)
            tg.start_soon(upstream_to_stt_queue, cancel_scope)
            tg.start_soon(llm_worker, cancel_scope)
            for _ in range(get_pipeline_tts_workers()):
                tg.start_soon(tts_worker, cancel_scope)


@app.post("/chat")
@app.post("/ai/chat")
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

    persona = get_persona(payload)
    lexicon = get_lexicon(persona)
    model = payload.get("model") or get_default_model()
    system_prompt = payload.get("system_prompt") or get_system_prompt(persona)
    has_system = any(msg.get("role") == "system" for msg in messages if isinstance(msg, dict))
    if lexicon:
        for msg in messages:
            if isinstance(msg, dict) and msg.get("role") == "user" and isinstance(msg.get("content"), str):
                msg["content"] = apply_lexicon(msg["content"], lexicon)
    final_messages = messages if has_system else [{"role": "system", "content": system_prompt}] + messages

    body = {
        "model": model,
        "messages": final_messages,
        "temperature": payload.get("temperature", 0.7),
        "max_tokens": payload.get("max_tokens", 256),
        "stream": False,
    }
    resp = await post_llm_local(body)
    if resp is not None:
        if resp.status_code < 500:
            return Response(
                content=resp.content,
                status_code=resp.status_code,
                media_type=resp.headers.get("content-type", "application/json"),
            )
        fallback = await post_llm_fallback_api(body)
        if fallback is not None:
            return Response(
                content=fallback.content,
                status_code=fallback.status_code,
                media_type=fallback.headers.get("content-type", "application/json"),
            )
        return Response(
            content=resp.content,
            status_code=resp.status_code,
            media_type=resp.headers.get("content-type", "application/json"),
        )

    fallback = await post_llm_fallback_api(body)
    if fallback is not None:
        return Response(
            content=fallback.content,
            status_code=fallback.status_code,
            media_type=fallback.headers.get("content-type", "application/json"),
        )
    return JSONResponse(
        {"error": "llm_unavailable", "detail": "local llm and fallback both failed"},
        status_code=503,
    )


@app.post("/chat/stream")
@app.post("/ai/chat/stream")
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

    persona = get_persona(payload)
    lexicon = get_lexicon(persona)
    model = payload.get("model") or get_default_model()
    system_prompt = payload.get("system_prompt") or get_system_prompt(persona)
    has_system = any(msg.get("role") == "system" for msg in messages if isinstance(msg, dict))
    if lexicon:
        for msg in messages:
            if isinstance(msg, dict) and msg.get("role") == "user" and isinstance(msg.get("content"), str):
                msg["content"] = apply_lexicon(msg["content"], lexicon)
    final_messages = messages if has_system else [{"role": "system", "content": system_prompt}] + messages

    body = {
        "model": model,
        "messages": final_messages,
        "temperature": payload.get("temperature", 0.7),
        "max_tokens": payload.get("max_tokens", 256),
        "stream": True,
    }
    timeout = httpx.Timeout(get_llm_timeout(), read=None)
    try:
        client = httpx.AsyncClient(timeout=timeout)
        req = client.build_request("POST", get_llm_url(), json=body)
        resp = await client.send(req, stream=True)
    except Exception:
        fallback = await post_llm_fallback_api(body)
        if fallback is not None and fallback.status_code == 200:
            text = extract_text_from_chat_completion(fallback.content)
            return Response(
                content=build_sse_from_text(text or ""),
                status_code=200,
                media_type="text/event-stream",
            )
        return JSONResponse(
            {"error": "llm_stream_unavailable", "detail": "local llm and fallback both failed"},
            status_code=503,
        )

    if resp.status_code != 200:
        content = await resp.aread()
        await resp.aclose()
        await client.aclose()
        fallback = await post_llm_fallback_api(body)
        if fallback is not None and fallback.status_code == 200:
            text = extract_text_from_chat_completion(fallback.content)
            return Response(
                content=build_sse_from_text(text or ""),
                status_code=200,
                media_type="text/event-stream",
            )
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
        finally:
            await resp.aclose()
            await client.aclose()

    return StreamingResponse(
        event_stream(),
        media_type=resp.headers.get("content-type", "text/event-stream"),
    )

@app.post("/tts")
@app.post("/ai/tts")
async def tts(request: Request) -> Response:
    try:
        payload = await request.json()
    except Exception:
        raw = await request.body()
        preview = raw[:200].decode("utf-8", errors="ignore")
        log_tts_bad_request("invalid_json", preview=preview)
        return JSONResponse({"error": "invalid json", "preview": preview}, status_code=400)
    text = payload.get("text")
    if not text:
        keys = ",".join(sorted(str(k) for k in payload.keys()))
        log_tts_bad_request("missing_text", keys=keys)
        return JSONResponse({"error": "text is required"}, status_code=400)
    status_code, data, media_type = await generate_tts_response(text, payload=payload)
    return Response(content=data, status_code=status_code, media_type=media_type)


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8081"))
    uvicorn.run("app_server:app", host="0.0.0.0", port=port, reload=False)
