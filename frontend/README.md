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
├─ app        # 전역 설정 (router, providers 등)
├─ pages      # 페이지 단위
├─ widgets    # 레이아웃 및 복합 UI
├─ features   # 사용자 행동 단위 기능
├─ entities   # 도메인 엔티티
└─ shared     # 공통 모듈 (api, ui, lib 등)
```
