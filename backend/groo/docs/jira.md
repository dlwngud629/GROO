인증 / 보안 인프라 구축

설명
JWT 기반 인증/인가 체계 및 보안 인프라 전반 구현

1. JWT 토큰 설계 및 발급 로직 구현(이슈번호 196)
내용
Access / Refresh Token 구조 정의
Claims(memberId, role, socialLoginYn 등) 설계
Story Point: 3

2. JWT 검증 필터 구현 (Authentication Filter)(이슈번호 197)
내용
Authorization Header 파싱
Access Token 유효성 검증
Story Point: 3

3. Spring Security Filter Chain 구성(이슈번호 198)
내용
인증 필요 / 불필요 URL 분리
CORS, CSRF, Stateless 설정
Story Point: 3

4. 인증 사용자 컨텍스트 설계(이슈번호 199)
내용
@AuthenticationPrincipal 기반 사용자 정보 주입
memberId, adminYn, socialLoginYn 포함
Story Point: 2

5. Refresh Token 저장 및 관리 정책 구현(이슈번호 200)
내용
저장소 선택(DB/Redis)
다중 로그인 허용 정책 반영
Story Point: 3

6. 토큰 재발급 공통 처리 로직 구현(이슈번호 201)
내용
Refresh Token 검증
Access Token 재발급
Story Point: 2

7. 로그아웃 토큰 무효화 처리(이슈번호 203)
내용
Refresh Token 삭제 또는 Blacklist 처리
Story Point: 2
