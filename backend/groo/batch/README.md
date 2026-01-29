# 배치 모듈 구조 안내

이 문서는 batch 모듈의 폴더/파일 역할을 정리합니다.

## Java 패키지

### `com.groo.batch`
- `BatchApplication.java`: 배치 애플리케이션 진입점.

### `com.groo.batch.config`
- `BatchConfig.java`: 공통 배치 인프라 설정(JobRepository, JobLauncher, 공통 리스너 등).
- `SchedulerConfig.java`: 스케줄 설정(크론 트리거, 프로파일별 ON/OFF).

### `com.groo.batch.ai`
- `config/AiConfig.java`: GMS 기반 AI 설정(프로바이더 선택, ChatModel/ChatClient 빈 구성).
- `client/AiChatClient.java`: 배치 로직에서 사용하는 모델/벤더 독립 AI 호출 인터페이스.
- `provider/OpenAiProvider.java`: GMS + OpenAI 호출 구현체.
- `provider/GeminiProvider.java`: GMS + Gemini 호출 구현체.
- `prompt/DailyReportPromptBuilder.java`: 일일 리포트용 프롬프트 템플릿 로딩/조립.
- `parser/ReportJsonParser.java`: LLM JSON 응답 파싱 및 내부 DTO/도메인 매핑 보조.

### `com.groo.batch.job`
- `dailyreport`: 배치 작업 1(당일 대화 회원 대상 보고서 생성).
  - `config/DailyReportJobConfig.java`: Job 정의.
  - `config/DailyReportStepConfig.java`: Step 정의.
  - `reader/DailyReportReader.java`: 당일 대화 회원 조회.
  - `processor/DailyReportProcessor.java`: AI 호출 및 결과 가공.
  - `writer/ReportWriter.java`: Report 저장.
  - `service/DailyReportService.java`: 흐름 오케스트레이션/공통 로직.
  - `dto/DailyReportInput.java`: 내부 입력 DTO.
  - `dto/DailyReportResult.java`: 내부 출력 DTO.
- `pending`: 배치 작업 2(프로세스 미정, 스캐폴딩만 준비).
  - `config/PendingJobConfig.java`: Job 정의 템플릿.
  - `config/PendingStepConfig.java`: Step 정의 템플릿.
  - `reader/PendingReader.java`: Reader 템플릿.
  - `processor/PendingProcessor.java`: Processor 템플릿.
  - `writer/PendingWriter.java`: Writer 템플릿.
  - `service/PendingService.java`: Service 템플릿.
  - `dto/PendingContext.java`: 내부 DTO 템플릿.

## 리소스

### `batch/src/main/resources/prompts/dailyreport`
- `system.prompt`: 시스템 프롬프트 템플릿.
- `user.prompt`: 유저 프롬프트 템플릿.
- `report_schema.json`: JSON 응답 스키마 템플릿.
