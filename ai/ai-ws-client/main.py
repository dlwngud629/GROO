import time
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from phoenix.otel import register  # 최신 import 경로
from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor
from opentelemetry import trace

# 1. Phoenix 트레이서 등록 (서버 주소 설정)
# endpoint 주소를 명시하거나, 생략 시 기본값(localhost:6006)을 사용합니다.
tracer_provider = register(
    project_name="my-ai-pipeline",
    endpoint="http://localhost:6006/v1/traces"
)
tracer = trace.get_tracer(__name__)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 모든 곳에서 오는 접속 허용
    allow_credentials=True,
    allow_methods=["*"],  # 모든 HTTP 메서드 허용
    allow_headers=["*"],  # 모든 헤더 허용
)
# 2. FastAPI 자동 추적 연결
FastAPIInstrumentor.instrument_app(app)

# --- AI 파이프라인 단계들 ---
def run_stt():
    with tracer.start_as_current_span("STT_Process") as span:
        time.sleep(0.5)
        span.set_attribute("output.text", "Hello World")
        return "Hello World"

def run_llm(text):
    with tracer.start_as_current_span("LLM_Inference") as span:
        time.sleep(1.2)
        return f"AI Response to: {text}"

@app.get("/ask")
async def ai_pipeline():
    with tracer.start_as_current_span("Total_AI_Pipeline"):
        text = run_stt()
        response = run_llm(text)
        return {"result": response}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)