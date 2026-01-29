# AI Runtime (one-folder setup)

Goal: run STT + LLM + TTS from this folder on a new machine with a few commands.

## 내일 컴퓨터 껐다 켠 뒤, 다시 실행하는 방법 (한국어)
아래 순서대로 입력하면 어제와 동일하게 실행됩니다.

1) 이 폴더로 이동  
```
cd C:\Users\SSAFY\Desktop\S14P11C108\ai
```

2) 도커 실행 (백그라운드)
```
docker compose up -d
```

3) 접속
- 대화 페이지: `http://localhost:8081/static/chat_client.html`
- 로그 페이지: `http://localhost:8081/browser_client.html`

멈추려면:
```
docker compose down
```

처음 설치 PC라면 1회만:
```
copy .env.example .env
```
그리고 `.env`에 `GMS_API_KEY`를 넣어야 합니다.

## What this includes
- WhisperLive (STT server)
- vLLM OpenAI-compatible server (LLM)
- FastAPI app_server (proxy for /ws, /chat, /tts)

## First-time setup
1) Install Docker + NVIDIA GPU support.
2) Copy env template and fill API key:
   - Copy `.env.example` -> `.env`
   - Set `GMS_API_KEY` in `.env`

## Run
From this folder:
```
docker compose up --build -d
```

## Open pages
- Chat UI: `http://localhost:8081/static/chat_client.html`
- Debug UI: `http://localhost:8081/browser_client.html`

## Notes
- Models are downloaded automatically on first run.
- Cached models are stored under:
  - `./.models` (LLM)
  - `./.cache/whisper-live` (STT)
- To stop:
```
docker compose down
```
