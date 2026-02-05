# Frontend (groo)

## 📌 Overview

본 디렉토리는 groo 서비스의 프론트엔드 영역입니다.  
Vite + React + TypeScript 기반으로 프로젝트를 초기화하고,  
Feature-Sliced Design(FSD) 아키텍처를 적용한 기본 구조를 구성했습니다.

---

## 🛠 Tech Stack

- React
- TypeScript
- Vite
- npm

---

## 📁 Project Structure (FSD)

```txt
src/
├─ app/                     # 전역 설정
│  ├─ layout/               # 레이아웃 컴포넌트
│  └─ providers/            # 전역 Provider (Router 등)
│
├─ pages/                   # 페이지 단위
│  ├─ avatar/ui/            # 아바타 꾸미기
│  ├─ board/ui/             # 게시판 (목록, 상세, 작성)
│  ├─ calendar/ui/          # 캘린더
│  ├─ chat/ui/              # 채팅
│  ├─ login/ui/             # 로그인
│  ├─ main/ui/              # 메인 페이지
│  ├─ policy/ui/            # 정책 목록
│  ├─ profile/ui/           # 프로필 관리
│  ├─ report/ui/            # 리포트
│  ├─ signup/ui/            # 회원가입
│  └─ splash/ui/            # 스플래시
│
├─ widgets/                 # 독립적인 복합 UI 블록
│  └─ BottomNav/ui/         # 하단 네비게이션
│
├─ features/                # 사용자 시나리오 기능
│  └─ auth/                 # 인증 관련 기능
│
├─ entities/                # 비즈니스 엔티티 (도메인 모델)
│  ├─ board/model/          # 게시판 store
│  ├─ child/model/          # 자녀 store
│  ├─ policy/model/         # 정책 store
│  └─ user/model/           # 사용자 store
│
└─ shared/                  # 공통 모듈
   ├─ api/                  # API 클라이언트 (auth, board, child, policy 등)
   ├─ assets/               # 공유 리소스 (fonts, report 이미지 등)
   ├─ config/               # 환경 설정
   ├─ lib/                  # 유틸리티 함수
   ├─ types/                # 공통 타입 정의
   └─ ui/                   # 공통 UI 컴포넌트 (Modal, Logo 등)
```

---

## 🚀 Getting Started

```bash
# 패키지 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build
```
