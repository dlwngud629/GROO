# AI 런타임 기술 문서 (로컬/배포 공통)

이 문서는 우리 AI 파이프라인(STT -> LLM -> TTS)의 설계, 적용 기술, 알고리즘, 성능 개선 포인트를 개발자 관점에서 정리한 문서다.

## 1. 한 줄 요약

- 오케스트레이터는 `FastAPI(ai-app)`로 통합
- 실시간 음성은 WebSocket 파이프라인(`/pipeline`, `/ai/pipeline`)
- 텍스트 API는 `/chat`, `/chat/stream`, `/tts`
- 로컬/외부 API 모드를 env로 스위칭

## 2. 전체 아키텍처

클라이언트/백엔드 -> Nginx(`/ai`, `/ai/pipeline`) -> `ai-app:8081` -> 각 모델 서비스

- STT: `ai-stt` (WhisperLive, `ws://ai-stt:9090`)
- LLM: `ai-llm` (vLLM OpenAI 호환, `:8000`)
- TTS: `ai-tts` (Fish Speech, `:8082 -> 컨테이너 8080`)
- 관측: `phoenix` + OTEL 옵션

핵심 엔드포인트:
- WebSocket: `/ws`, `/ai/ws`, `/pipeline`, `/ai/pipeline`
- HTTP: `/chat`, `/ai/chat`, `/chat/stream`, `/ai/chat/stream`, `/tts`, `/ai/tts`, `/health`

## 3. 모델/기술 선택 근거

### 3.1 STT (WhisperLive + faster_whisper)
- 이유:
  - 실시간 오디오 스트리밍 처리(WebSocket)에 적합
  - GPU 기반 추론 지원
  - 후처리/전처리 커스터마이징이 쉬움
- 현 상태:
  - 기본 운영: `faster_whisper`
  - `ai-stt-trt`(TensorRT 경로) 서비스 정의는 있음
  - 일부 환경에서는 TensorRT 미지원으로 `faster_whisper` fallback 발생 가능

### 3.2 LLM (vLLM OpenAI 호환 서버)
- 이유:
  - OpenAI API 스키마 호환으로 오케스트레이터 단순화
  - 스트리밍 응답 처리 쉬움
  - 로컬 모델 운영과 API 대체가 모두 가능
- 대표 모델:
  - 기본 로컬: `Qwen/Qwen2.5-1.5B-Instruct`
  - API 모드 전환 가능(`LLM_USE_API=1`)

### 3.3 TTS (Fish Speech 중심 + API fallback)
- 이유:
  - 로컬 운영 가능(네트워크 의존도 감소)
  - 레퍼런스/캐시 전략 적용 가능
  - 필요 시 API TTS로 안전 전환 가능
- 제공 모드:
  - `TTS_PROVIDER=fish | api | kokoro`

## 4. 적용된 알고리즘/기법 (핵심)

## 4.1 Aho-Corasick 사전 치환
- 라이브러리: `pyahocorasick`
- 목적:
  - STT/LLM 문장 정규화
  - 도메인 어휘, 고유명사, 발화 치환 안정화
- 구현 포인트:
  - persona별 lexicon 로드
  - 오토마톤 캐싱 후 반복 매칭

## 4.2 Go Channel/Goroutine 방식 차용 (Python)
- Go의 채널/고루틴 개념을 Python에서 아래 구조로 구현:
  - `asyncio.Queue` (채널 역할)
  - 다중 worker task (고루틴 역할)
- 파이프라인 분리:
  - `upstream_to_stt_queue` (입력)
  - `llm_worker` (문장 생성)
  - `tts_worker` (오디오 합성)
- 효과:
  - 블로킹 구간 분리
  - STT/LLM/TTS 동시성 향상

## 4.3 STT 전처리/후처리 파이프
- 전처리(옵션):
  - `webrtcvad` 기반 VAD 게이팅
  - `ffmpeg` 또는 `sox` 노이즈 감소
  - `pydub.detect_nonsilent` 무음 트리밍
- 후처리:
  - `pykospacing` 띄어쓰기 보정
  - `hanspell` 맞춤법 보정
  - persona lexicon 치환(Aho-Corasick)
- 캐시:
  - 후처리 결과 LRU 캐시(`POSTPROCESS_CACHE`)

## 4.4 LLM 문장 단위 스트리밍
- `/chat/stream` + 파이프라인 내부 sentence segmentation
- 구현:
  - 스트림 토큰 누적 후 문장 구분
  - 최소 길이 조건(`PIPELINE_MIN_SENTENCE_CHARS`)으로 짧은 문장 필터
- 효과:
  - 전체 답변 완료 전 첫 문장 선출력 가능
  - TTS 병렬 처리와 결합해 체감 지연 감소

## 4.5 TTS 캐시/워밍업
- 디스크 캐시:
  - 키 구성: provider/model/voice/format/reference/seed/text 해시
  - 중복 요청 시 캐시 히트로 즉시 반환
- Fish 메모리 캐시 옵션:
  - `use_memory_cache` 전달
- 워밍업:
  - 앱 startup 시 TTS/STT warmup task 실행

## 4.6 관측(Observability)
- JSONL 파이프라인 로그:
  - `pipeline_open`, `pipeline_stt_final`, `pipeline_llm_sentence`, `pipeline_tts_audio` 등
- OTEL 연동:
  - `OTEL_EXPORTER_OTLP_ENDPOINT` 설정 시 trace export
- Phoenix 컨테이너 지원:
  - 로컬 추적 시각화 가능

## 5. 성능 개선을 위해 실제 적용한 항목

아래는 “코드에 반영된 개선”만 정리했다.

1. WebSocket 실시간 파이프라인 도입 (`/pipeline`)
2. STT/LLM/TTS 단계 분리 + Queue 기반 비동기 병렬화
3. LLM 문장 단위 스트리밍 + 다중 TTS worker
4. TTS 디스크 캐시 + Fish 메모리 캐시 옵션
5. STT 전처리 옵션(노이즈/무음 트리밍) 토글화
6. STT 후처리(띄어쓰기/맞춤법/lexicon) 모듈화
7. startup warmup(STT/TTS)로 콜드스타트 완화
8. 파이프라인 JSONL 로그 + OTEL 연동으로 병목 추적 가능

## 6. 현재 코드 기준 상태표

`적용됨` = 현재 기본 코드에 존재  
`옵션` = 코드에 있으나 env/환경 의존  
`시도/제약` = 구성은 있으나 환경 제약 존재

- STT faster_whisper: `적용됨`
- STT TensorRT 경로(`ai-stt-trt`): `시도/제약` (환경별 fallback 가능)
- TensorRT-LLM(STT 가속 경로): `시도/제약` (서버 환경 미지원 시 faster_whisper로 fallback)
- LLM 로컬(vLLM): `적용됨`
- LLM API 모드 전환(`LLM_USE_API`): `옵션`
- TTS fish: `적용됨`
- TTS api/kokoro provider: `옵션`
- Aho-Corasick lexicon: `적용됨`
- pykospacing/hanspell: `옵션`(패키지/토글 의존)
- webrtcvad 로컬 VAD: `옵션`
- ffmpeg/sox/pydub 전처리: `옵션`
- Queue 기반 병렬 파이프라인(Go 방식 차용): `적용됨`
- OTEL/Phoenix 관측: `옵션`
- 양자화 체크포인트(Fish int8 계열 사용): `시도/적용(체크포인트 의존)`
- LoRA 튜닝(STT/LLM): `미적용` (학습 파이프라인 별도 필요)
- AI-Hub 기반 파인튜닝: `미적용` (데이터 준비/학습/검증 파이프라인 별도 필요)

## 6.1 시도 이력 요약 (발표용)

- TensorRT-LLM 가속 경로를 도입하기 위해 `ai-stt-trt` 서비스를 별도 구성
- 실환경에서 TensorRT 미지원 이슈가 발생하면 자동으로 `faster_whisper` fallback
- Fish TTS는 int8 체크포인트를 기준으로 로컬 운영 시도
- LoRA/파인튜닝은 운영 안정성 우선으로 코드 경로에는 반영하지 않고, 학습 트랙으로 분리

## 7. 로그 기반 관측 예시 (현재 저장 로그 기준)

`ai/.logs/pipeline.jsonl` 집계 예시:
- 총 이벤트: 612
- 세션 오픈(`pipeline_open`): 88
- STT final: 65
- LLM sentence: 110
- TTS audio: 93
- TTS 오디오 바이트 평균: 150,193.55 bytes
- TTS 오디오 바이트 최소/최대: 74,496 / 199,296 bytes

주의:
- 위 수치는 특정 로그 스냅샷 기준이며, 환경/모델/시나리오에 따라 달라진다.
- 발표용 확정 수치는 동일 시나리오로 재측정 후 고정해야 한다.

## 8. 실행 가이드 (요약)

`ai` 폴더에서:

```bash
docker compose up -d --build ai-stt ai-llm ai-tts ai-app
```

점검:

```bash
curl http://localhost:8081/health
curl http://localhost:8000/v1/models
curl -s -X POST http://localhost:8081/chat -H "Content-Type: application/json" -d '{"messages":[{"role":"user","content":"hello"}],"max_tokens":32}'
curl -s -X POST http://localhost:8081/tts -H "Content-Type: application/json" -d '{"text":"hello test","format":"mp3"}' --output .tmp_tts_test.mp3
```

## 9. 운영 시 주의사항

1. 환경변수 우선순위
- `docker-compose.yml`의 env가 실제 동작을 결정
- `.env` 변경 후에는 관련 컨테이너 재기동 필요

2. WebSocket 경로 일치
- 프론트/Nginx/ai-app 모두 `/ai/pipeline`로 통일 권장

3. 인코딩/로그 문자 깨짐
- Windows 콘솔 코드페이지 영향 가능
- 문서/설정 편집은 UTF-8 고정 권장

4. 데모 하드코딩 코드
- 시연용 하드코딩이 남아 있으면 실제 모델 검증이 왜곡됨
- 운영 전 반드시 제거 후 smoke test 재실행

## 10. 다음 고도화 우선순위

1. STT TensorRT 경로 완전 안정화(환경 호환성 정리)
2. persona별 lexicon/후처리 룰셋 버전 관리
3. 파이프라인 지표(첫 토큰/첫 음성/총 RTT) 정량 대시보드화
4. 실패 재시도 정책(LLM/TTS) 표준화
5. 운영 체크리스트 자동화(헬스 + 샘플 대화 + 오디오 생성)
