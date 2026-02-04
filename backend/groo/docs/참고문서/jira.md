인증 / 보안 인프라 구축

설명
JWT 기반 인증/인가 체계 및 보안 인프라 전반 구현

1. [완료] JWT 토큰 설계 및 발급 로직 구현(이슈번호 196)
내용
Access / Refresh Token 구조 정의
Claims(memberId, role, socialLoginYn 등) 설계
Story Point: 3

2. [완료] JWT 검증 필터 구현 (Authentication Filter)(이슈번호 197)
내용
Authorization Header 파싱
Access Token 유효성 검증
Story Point: 3

3. [완료] Spring Security Filter Chain 구성(이슈번호 198)
내용
인증 필요 / 불필요 URL 분리
CORS, CSRF, Stateless 설정
Story Point: 3

4. [완료] 인증 사용자 컨텍스트 설계(이슈번호 199)
내용
@AuthenticationPrincipal 기반 사용자 정보 주입
memberId, adminYn, socialLoginYn 포함
Story Point: 2

5. [완료] Refresh Token 저장 및 관리 정책 구현(이슈번호 200)
내용
저장소 선택(DB/Redis)
다중 로그인 허용 정책 반영
Story Point: 3

6. [완료] 토큰 재발급 공통 처리 로직 구현(이슈번호 201)
내용
Refresh Token 검증
Access Token 재발급
Story Point: 2

7. [완료] 로그아웃 토큰 무효화 처리(이슈번호 203)
내용
Refresh Token 삭제 또는 Blacklist 처리
Story Point: 2


---
🎯 회원 BE 구현 (Member Backend Implementation)(epic 이슈번호 143)
설명
회원 인증, 회원 관리, 아이 관리 기능을 포함한 백엔드 API 구현 및 검증

Tasks (Epic 하위 작업)
스토리 포인트 기준
1: 단순 CRUD
2: 검증/조건 분기 포함
3: 인증·보안·외부 연동
5: 복합 플로우 + 예외 다수

🔐 Auth (인증)
1. [완료] 일반 로그인 API 구현(jira 이슈번호 175)
설명: 이메일/비밀번호 기반 로그인 및 JWT 발급
Story Point: 3

2. 카카오 로그인 API 구현(이슈번호 176)
설명: 카카오 OAuth 토큰 검증 및 회원 존재 여부 판단
Story Point: 5

3. [완료] 이메일 인증코드 전송 API 구현(이슈번호 177)
설명: 회원가입/비밀번호 재설정용 이메일 인증코드 발송
Story Point: 3

4. [완료] 이메일 인증코드 검증 API 구현(이슈번호 178)
설명: 인증코드 유효성 검증
Story Point: 2

5. [완료] 토큰 재발급 API 구현(이슈번호 179)
설명: Refresh Token 검증 및 Access Token 재발급
Story Point: 3

6. [완료] 로그아웃 API 구현(이슈번호 180)
설명: Refresh Token 무효화 처리
Story Point: 2

7. [완료] 현재 로그인 사용자 조회 API 구현(이슈번호 181)
설명: 토큰 기반 사용자 정보 조회
Story Point: 2

👤 Member (회원)
8. [완료] 일반 회원가입 API 구현(이슈번호 182)
설명: 이메일 기반 부모 회원가입
Story Point: 3

9. 카카오 회원가입 API 구현(이슈번호 183)
설명: 카카오 로그인 미가입자 대상 회원가입
Story Point: 3

10. [완료] 이메일 중복 확인 API 구현(이슈번호 184)
설명: 회원가입 전 이메일 중복 여부 확인
Story Point: 1

11. [완료] 닉네임 중복 확인 API 구현(이슈번호 185)
설명: 회원 닉네임 중복 여부 확인
Story Point: 1

12. 내 정보 조회 API 구현(이슈번호 186)
설명: 마이페이지용 사용자 정보 조회
Story Point: 1

13. 내 정보 수정 API 구현(이슈번호 187)
설명: 닉네임/지역/프로필 이미지 수정
Story Point: 2

14. 비밀번호 변경 API 구현(이슈번호 188)
설명: 일반 로그인 사용자 비밀번호 변경
Story Point: 2

15. 비밀번호 재설정 플로우 API 구현(이슈번호 189)
설명: 요청 → 인증 → 재설정 3단계
Story Point: 5

16. 회원 탈퇴 API 구현(이슈번호 190)
설명: 회원 및 연관 데이터 일괄 삭제
Story Point: 3

👶 Child (아이 관리)
17. 아이 추가 API 구현(이슈번호 191)
설명: 부모 회원 하위 아이 등록
Story Point: 2

18. 아이 목록 조회 API 구현(이슈번호 192)
설명: 아이 리스트 요약 조회
Story Point: 1

19. 아이 상세 조회 API 구현(이슈번호 193)
설명: 아이 상세 정보 조회
Story Point: 1

20. 아이 정보 수정 API 구현(이슈번호 194)
설명: 아이 프로필 정보 수정
Story Point: 2

21. 아이 삭제 API 구현(이슈번호 195)
설명: 아이 정보 삭제
Story Point: 1


실제 추천 개발 순서 (To-Do 리스트)
[1] JWT / Security 설정
[2] 일반 회원가입
[3] 일반 로그인
[4] auth/me
[5] 로그아웃
[6] 토큰 재발급
[7] 이메일 인증
[8] 비밀번호 재설정
[9] 아이 관리
[10] 카카오 로그인
[11] 카카오 회원가입
