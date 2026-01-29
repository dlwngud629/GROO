import axios from "axios";

/**
 * [공통] Axios 인스턴스 설정
 * baseURL: 모든 API 요청의 기본 주소 (/api/v1)
 */
export const api = axios.create({
  baseURL: "/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * [공통] 백엔드 응답 규격 인터페이스
 * code: SUCCESS, KAKAO_NEED_SIGNUP 등 서버 정의 코드
 * message: 사용자에게 보여줄 안내 문구
 * data: 실제 데이터 본문
 */
export interface ApiResponse<T> {
  code: string;
  message: string;
  data: T;
}
