# 로컬 AI 포팅 매뉴얼 (GMS 미사용 기준)

이 문서는 `ai` 폴더를 다른 환경으로 옮겨서 **로컬 STT/LLM/TTS**로 실행하는 절차를 정리한 매뉴얼입니다.  
대상 스택:
- STT: `ai-stt` (WhisperLive)
- LLM: `ai-llm` (vLLM OpenAI 호환 서버)
- TTS: `ai-tts` (Fish Speech)
- 오케스트레이터/API/WS: `ai-app` (FastAPI)

## 1. 서비스 흐름

기본 호출 흐름:
- 프론트/백엔드 -> Nginx(`/ai`, `/ai/pipeline`) -> `ai-app:8081`
- `ai-app` 내부:
  - STT WebSocket 업스트림: `WHISPERLIVE_WS` (기본 `ws://ai-stt:9090`)
  - LLM 업스트림: `ai-llm` (`/v1/chat/completions`)
  - TTS 업스트림: `TTS_PROVIDER=fish`일 때 `FISH_TTS_URL`
  - 실시간 파이프라인 WebSocket: `/pipeline`, `/ai/pipeline`

## 2. 사전 준비

필수:
- Docker Engine
- Docker Compose v2
- NVIDIA Driver + NVIDIA Container Toolkit
- GPU 사용 가능 환경

확인 명령:

```bash
docker --version
docker compose version
nvidia-smi
```

## 3. 포팅 시 사용할 `.env.example` 템플릿

아래 블록을 그대로 `ai/.env.example` 내용으로 사용하면 됩니다.  
이 템플릿은 **로컬 AI 실행 기본값**(LLM/TTS 모두 로컬) 기준입니다.

```env
# ===== Core endpoints (fallback / optional) =====
GMS_API_KEY=
GMS_BASE_URL=https://gms.ssafy.io/gmsapi/
GMS_TTS_URL=https://gms.ssafy.io/gmsapi/api.openai.com/v1/audio/speech

# ===== LLM mode =====
# 0: local vLLM, 1: external API
LLM_USE_API=0
LLM_API_MODEL=gpt-4o-mini
LLM_MODEL=Qwen/Qwen2.5-1.5B-Instruct

# ===== Prompt =====
SYSTEM_PROMPT=당신은 부모 상담 대화 도우미입니다. 항상 한국어로 답하고, 공감 한 문장과 실천 제안 한 문장을 1~2문장으로 짧게 말하세요. 목록/이모지/따옴표/마크다운은 사용하지 마세요.
SYSTEM_PROMPT_PARENT=당신은 부모 상담 대화 도우미입니다. 부모의 걱정을 존중하는 존댓말로, 공감 1문장 + 구체적 제안 1문장으로 답하세요. 답변은 한국어 1~2문장으로 짧게 유지하고 목록/이모지/따옴표/마크다운은 쓰지 마세요.
SYSTEM_PROMPT_CHILD=당신은 아이와 대화하는 친구형 상담 도우미입니다. 쉬운 한국어와 짧은 문장으로 말하고, 감정을 먼저 인정한 뒤 부담 없는 질문을 최대 1개만 하세요. 목록/이모지/따옴표/마크다운은 쓰지 마세요.

# ===== TTS mode =====
# api | fish | kokoro
TTS_PROVIDER=fish

# API TTS fallback values
TTS_API_MODEL=gpt-4o-mini-tts
TTS_API_VOICE=shimmer
TTS_MODEL=gpt-4o-mini-tts
TTS_VOICE=shimmer

# Fish TTS
FISH_TTS_URL=http://ai-tts:8080/v1/tts
TTS_REFERENCE_ID=
TTS_SEED=42

# Output format
TTS_FORMAT=mp3

# ===== STT upstream =====
WHISPERLIVE_WS=ws://ai-stt:9090

# ===== Pipeline behavior =====
STT_PIPELINE_PREPROCESS_BATCH=0
STT_PIPELINE_LOCAL_VAD=0

# ===== Logging / tracing =====
PIPELINE_LOG_PATH=/app/.logs/pipeline.jsonl
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:6006/v1/traces
OTEL_SERVICE_NAME=groo-ai-app
OTEL_EXPORTER_OTLP_HEADERS=
```

## 4. `.env` 생성

`ai` 폴더에서:

```bash
cp .env.example .env
```

운영에서 API로 전환할 때만:
- `LLM_USE_API=1`
- `TTS_PROVIDER=api`
- `GMS_API_KEY` 설정

## 5. 로컬 AI 스택 기동

```bash
docker compose up -d --build ai-stt ai-llm ai-tts ai-app
```

상태 확인:

```bash
docker compose ps
```

정상 기준:
- `ai-stt`, `ai-llm`, `ai-tts`, `ai-app`가 모두 `Up`

## 6. 기능 점검 (스모크 테스트)

## 6.1 오케스트레이터 헬스

```bash
curl http://localhost:8081/health
```

정상 응답:

```json
{"ok":true}
```

## 6.2 LLM 모델 로드 확인

```bash
curl http://localhost:8000/v1/models
```

`LLM_MODEL`이 목록에 있으면 정상.

## 6.3 채팅 단건 확인

```bash
curl -s -X POST http://localhost:8081/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello from local chat test"}],"max_tokens":64}'
```

## 6.4 채팅 스트리밍 확인

```bash
curl -N -X POST http://localhost:8081/chat/stream \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Please say a short greeting"}],"max_tokens":64}'
```

SSE(`data: ...`)가 순차 출력되면 정상.

## 6.5 TTS 확인

```bash
curl -s -X POST http://localhost:8081/tts \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello. This is a local TTS smoke test.","format":"mp3"}' \
  --output .tmp_tts_test.mp3
```

파일 크기 확인:

```bash
ls -lh .tmp_tts_test.mp3
```

## 7. 운영 중 자주 쓰는 명령

`ai-app`만 재시작:

```bash
docker compose restart ai-app
```

AI 전체 재시작:

```bash
docker compose restart ai-stt ai-llm ai-tts ai-app
```

로그 확인:

```bash
docker logs -f ai-app
docker logs -f ai-llm
docker logs -f ai-stt
docker logs -f ai-tts
```

종료:

```bash
docker compose down
```

## 8. Nginx 연동 체크포인트

서버 도메인 기준 연동 시 필요한 location:
- `/ai/` -> `ai-app:8081`
- `/ai/pipeline` -> `ai-app:8081` (WebSocket Upgrade 헤더 포함)

필수 옵션:
- `proxy_http_version 1.1`
- `Upgrade`, `Connection` 헤더 전달
- 충분히 긴 `proxy_read_timeout`

## 9. 장애 대응 가이드

`/chat` 500:
- `ai-llm` 준비 전(콜드 스타트) 가능성 큼
- `curl http://localhost:8000/v1/models` 먼저 확인
- `docker logs ai-app`에서 upstream timeout 확인

WS 즉시 종료:
- `WHISPERLIVE_WS` 주소 오타/해석 실패 확인
- `ai-stt` 포트 `9090` 리슨 확인
- Nginx의 WebSocket 업그레이드 설정 확인

`/tts` 500:
- `TTS_PROVIDER=fish` 확인
- `FISH_TTS_URL=http://ai-tts:8080/v1/tts` 확인
- `docker logs ai-tts`로 체크포인트/레퍼런스 로드 오류 확인

파이프라인 로그 파일 미생성:
- `PIPELINE_LOG_PATH`는 이벤트 발생 후 생성됨
- 먼저 `/chat` 또는 `/pipeline` 호출 후 `ai/.logs` 확인

## 10. 권장 안정 베이스라인

데모/운영 전 최소 권장값:
- `LLM_USE_API=0`
- `LLM_MODEL=Qwen/Qwen2.5-1.5B-Instruct`
- `TTS_PROVIDER=fish`
- `WHISPERLIVE_WS=ws://ai-stt:9090`
- `PIPELINE_LOG_PATH=/app/.logs/pipeline.jsonl`

점검 순서:
1. `/health`
2. `/v1/models`
3. `/chat`
4. `/tts`
5. 프론트에서 `/ai/pipeline` WebSocket 연결

