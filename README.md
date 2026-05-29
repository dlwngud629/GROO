# 🌳 Groo

<div align="center">

부모와 아이를 위한 **양육 지원 웹앱(PWA)** 서비스  
리포트 · 일정 · 정책(지원금) · 커뮤니티 · 아이모드 · AI 대화

![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-61DAFB?logo=react&logoColor=white)
![Backend](https://img.shields.io/badge/Backend-Spring%20Boot%203.5-6DB33F?logo=springboot&logoColor=white)
![Database](https://img.shields.io/badge/DB-Oracle%20ADB-F80000?logo=oracle&logoColor=white)
![DevOps](https://img.shields.io/badge/DevOps-Docker%20%2B%20Jenkins-2496ED?logo=docker&logoColor=white)
![App](https://img.shields.io/badge/App-PWA-5A0FC8)

</div>

---

## **1. 서비스 소개**

`Groo`는 부모와 아이의 일상을 연결해 주는 통합 양육 지원 서비스입니다.

- 부모: 리포트/일정/정책/커뮤니티 기능으로 양육 의사결정 보조
- 아이: 아이모드 UI, 캐릭터 상호작용, 대화 기능 제공
- 운영: 멀티모듈 백엔드 + Jenkins 기반 CI/CD로 배포 자동화

### 문제 정의

- 양육 관련 정보가 여러 곳에 흩어져 관리가 어려움
- 부모/아이가 동일 UX를 사용해 몰입도와 사용성이 낮음
- 배포 자동화 부족으로 안정적인 릴리즈가 어려움

### 해결 방식

- 부모 모드/아이 모드 분리 UX
- 실사용 중심 기능(정책, 일정, 리포트, 커뮤니티) 통합
- API/Batch 분리 + 자동 배포 파이프라인 구축

---

### 노션 링크
- [Notion](https://www.notion.so/C108-2e1f08c9f52880549fc8fe6e3d521842)
  
## **2. 핵심 기능**

| 영역 | 기능 | 설명 | 화면 |
|---|---|---|---|
| 인증/회원 | 일반 로그인, 카카오 로그인, 비밀번호 재설정 | 계정 기반 인증과 소셜 로그인 지원 | `[이미지 예정]` |
| 메인 | 부모 메인 / 아이 메인 | 사용자 역할별 메인 경험 분리 | `[이미지 예정]` |
| 리포트 | 아기 리포트, 부모 리포트, 월간 리포트 | 활동/감정/기록 흐름 확인 | `[이미지 예정]` |
| 일정 | 캘린더 기반 일정 CRUD | 일정 등록/수정/삭제 | `[이미지 예정]` |
| 정책 | 정책 목록/상세/필터/추천 | 조건 기반 탐색과 개인화 추천 | `[이미지 예정]` |
| 커뮤니티 | 게시글/댓글/좋아요/내활동 | 정보 공유 및 사용자 상호작용 | `[이미지 예정]` |
| 아이모드 | 쑥쑥이 꾸미기 | 아이템 미리보기/적용 | `[이미지 예정]` |
| AI 대화 | 부모/아이 채팅 | 프록시 기반 AI 런타임 연동 | `[이미지 예정]` |

---

## **3. 서비스 아키텍처**

![Groo 서비스 아키텍처](docs/그루_서비스아키텍처.jpg)

원본 파일: `docs/그루_서비스아키텍처.jpg`

### 백엔드 모듈 구조

```text
backend/groo
├─ common  : 공통 응답/예외/유틸
├─ domain  : 핵심 비즈니스 로직/엔티티/리포지토리
├─ api     : 실시간 HTTP API 서버
└─ batch   : 정기/대량 처리 배치 서버
```

---

## **4. 기술 스택**

### Frontend

- `React 19`, `TypeScript`, `Vite`
- `React Router`, `Zustand`, `Axios`
- `Tailwind CSS`, `Framer Motion`
- `Three.js`, `@react-three/fiber`, `@react-three/drei`

### Backend

- `Java 17`, `Spring Boot 3.5.x`
- `Spring Security`, `JWT`, `OAuth2`
- `Spring Data JPA`, `QueryDSL`, `Spring Batch`
- `Oracle JDBC`, `Redis`

### Infra / DevOps

- `Docker`, `Docker Compose`, `Nginx`
- `Jenkins` CI/CD
- `Let's Encrypt (Certbot)`
- `Mattermost` 배포 알림

### External Service

- Oracle Autonomous Database (Wallet/mTLS)
- Kakao Login
- AWS S3
- Gmail SMTP
- 복지로 OpenAPI
- GMS AI

---

## **5. 프로젝트 구조**

```text
groo/
├─ backend/groo/
│  ├─ api/
│  ├─ batch/
│  ├─ common/
│  ├─ domain/
│  └─ docs/
├─ frontend/groo/
│  ├─ src/
│  └─ public/
├─ ai/
├─ infra/
├─ exec/
├─ Jenkinsfile
└─ README.md
```

---

## **6. ERD**

- ERD 이미지: `docs/Groo_ERD.png`
- DB 스키마: `backend/groo/docs/scheme`

![Groo ERD](docs/Groo_ERD.png)

원본 파일: `docs/Groo_ERD.png`

---

## **7. API 명세서**
- [API 명세(Notion)](https://www.notion.so/API-2e1f08c9f528819d9a8afbd0f6ed0188)

## **8. 시연 영상 / 스크린샷**

### 시연 영상

- 

### 기능별 이미지 자리

- 로그인/회원가입: `docs/images/feature-auth.png`
- 메인(부모/아이): `docs/images/feature-main.png`
- 리포트: `docs/images/feature-report.png`
- 일정: `docs/images/feature-calendar.png`
- 정책: `docs/images/feature-policy.png`
- 커뮤니티: `docs/images/feature-board.png`
- 아이모드/꾸미기: `docs/images/feature-avatar.png`
- AI 대화: `docs/images/feature-chat.png`

```text
[TODO] 실제 이미지/영상 링크 반영
```

---

## **9. 로컬 실행 가이드**

### Frontend

```bash
cd frontend/groo
npm install
npm run dev
```

- 접속: `http://localhost:5173`

### Backend API

```bash
cd backend/groo
./gradlew :api:bootRun
```

### Backend Batch

```bash
cd backend/groo
./gradlew :batch:bootRun
```

### AI Runtime (선택)

```bash
cd ai
copy .env.example .env
docker compose up -d
```

---

## **10. 배포(CI/CD) 개요**

- 파이프라인: `Jenkinsfile`
- 브랜치 정책: `develop`, `master`
- API/Batch: Docker 이미지 빌드 후 Compose 배포
- Frontend: `dist` 빌드 산출물을 `build_YYYYMMDD_HHMMSS` 폴더로 배포 후 `current` 심링크 교체

### Jenkins Credentials ID (현재 Jenkinsfile 기준)

- `ORACLE_USERNAME`
- `ORACLE_PASSWORD`
- `JWT_SECRET_KEY`
- `MAIL_USERNAME`
- `MAIL_PASSWORD`
- `AWS_ACCESS_KEY`
- `AWS_SECRET_KEY`
- `OPENAPI_BOKJIRO_KEY`
- `GMS_KEY`
- `BATCH_AI_PROVIDER`
- `MATTERMOST_WEBHOOK_URL`

---

## **11. 외부 서비스 설정 체크리스트**

### 11.1 Kakao Login

1. 카카오 디벨로퍼스 앱 생성
2. 앱/비즈니스 정보 등록
3. 플랫폼(Web) 도메인 등록
4. Redirect URI 등록
5. JavaScript 키/REST API 키 발급
6. 프론트 `VITE_KAKAO_JS_KEY` 설정
7. 백엔드 OAuth 설정 검증

### 11.2 Oracle ADB

1. Wallet 발급
2. 서버 Wallet 경로 구성
3. `TNS_ADMIN`, DB 계정 변수 주입
4. API/Batch 접속 테스트

### 11.3 AWS S3

1. 버킷 생성
2. IAM Access Key 발급
3. 배포 변수(`AWS_ACCESS_KEY`, `AWS_SECRET_KEY`) 주입
4. 파일 업로드 테스트

### 11.4 SMTP

1. 메일 계정 및 앱 비밀번호 준비
2. `MAIL_USERNAME`, `MAIL_PASSWORD` 주입
3. 인증 메일 발송 테스트

### 11.5 복지로/GMS

1. 복지로 OpenAPI 키 발급
2. GMS 키 발급
3. 배치 실행으로 호출 검증

---

## **12. 팀 구성**

### 12.1 역할 요약

| 이름 | 포지션 | 담당 도메인 | 핵심 역할 요약 |
|---|---|---|---|
| `이주형` | 팀장 | `[백엔드/DB]` | `[리포트/게시판/스케줄링/DB 설계]` |
| `강산천` | 팀원 | `[백엔드/인프라/프론트엔드]` | `[백엔드 구조 설계/회원 API/인증/예외 처리/CI-CD/UI-UX 및 상태관리 구현]` |
| `박성환` | 팀원 | `[백엔드]` | `[정책/스케줄링/요약 처리]` |
| `이다희` | 팀원 | `[프론트엔드]` | `[UI-UX 및 상태관리 구현]` |
| `최성민` | 팀원 | `[프론트엔드]` | `[UI-UX 및 상태관리 구현]` |
| `임재호` | 팀원 | `[AI/프론트엔드]` | `[STT/LLM/TTS 연동/음성 대화]` |

## **13. 관련 문서**

- 포팅 매뉴얼: `exec/포팅_매뉴얼.md`
- 포팅 매뉴얼 PDF: `exec/포팅_매뉴얼.pdf`
- 외부 서비스 분석: `exec/외부서비스_분석.md`
- DB 덤프파일: `exec/SSAFY_dump.zip`

## 14. 🎬 시연 영상

### 14.1 공통 기능

#### 🔐 로그인

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-login.mp4)

• 서비스 이용을 위한 사용자 인증  

---

#### 📝 회원가입

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-signup.mp4)

• 신규 회원 정보 등록 및 계정 생성  

---

#### 🌙 야간 모드

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-dark-mode.mp4)

• 시력 보호를 위한 다크모드 UI 전환  

---

### 14.2 부모 모드 (Parent Mode)


#### 📅 일정 관리

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-calendar.mp4)

• 일정 조회 / 생성 / 수정 / 삭제  

---

#### 💰 지원금 정책

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-policy.mp4)

• 지원금 및 맞춤형 정책 확인  
• 복지로 외부 연결 지원  

---

#### 👤 마이페이지

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-mypage.mp4)

• 닉네임 및 알림 설정 변경  
• 아이 정보 관리 및 계정 설정  

---

#### 📊 리포트

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-report.mp4)

• 아이/부모별 맞춤 분석 리포트 확인  

---

#### 🤖 AI 챗봇 (부모)

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-parent-chat.mp4)

• 부모 전용 고민 상담 AI 서비스  

---

#### 🗂 커뮤니티

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-community.mp4)

• 게시글 상세 조회  
• 댓글 생성 / 수정 / 삭제  

---

#### ✍ 글 작성

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-post-write.mp4)

• 커뮤니티 게시글 신규 등록  

---

### 14.3 아이 모드 (Child Mode)

#### 🎨 아바타 꾸미기

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-avatar.mp4)

• 아이템 구매 및 아바타 적용  

---

#### 🤖 AI 챗봇 (아이)

[시연 영상](https://raw.githubusercontent.com/dlwngud629/GROO/master/docs/videos/demo-child-chat.mp4)

• 아이 눈높이에 맞춘 대화형 상담  


## **15. 유스케이스 다이어그램**

![Groo 유스케이스 다이어그램](docs/Usecase-Diagram.png)

#### **핵심 액터 및 기능 분석**
* **비회원(Guest)**: 서비스의 전반적인 내용을 둘러보고 **회원가입**을 진행할 수 있습니다.
* **부모(Parent)**: 로그인 후 **부모 모드**에 진입하여 일정 관리, 지원금 정책 확인, 커뮤니티 활동 및 마이페이지 내 아이 정보 관리 등 서비스의 모든 권한을 가집니다.
* **아이(Child)**: **아이 모드**를 통해 본인만의 아바타를 꾸미고, 정서적 교감을 위한 AI 챗봇 상담 기능을 이용합니다.

---

