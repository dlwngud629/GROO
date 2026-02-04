import axios from "axios";
import { useAuthStore } from "../../entities/user/model/store";

// 환경 변수로 API 주소 동적 연결
const BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "https://i14c108.p.ssafy.io/api/v1";

/**
 * [공통] Axios 인스턴스 설정
 * baseURL: 모든 API 요청의 기본 주소
 * - 로컬: http://localhost:8080/api/v1
 * - 배포: https://i14c108.p.ssafy.io/api/v1
 */
export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // 쿠키 교환 필수 (Refresh Token)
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

// Request Interceptor: AccessToken 주입
api.interceptors.request.use(
  (config) => {
    // 인증이 필요 없는 엔드포인트 목록
    const publicEndpoints = [
      "/auth/login",
      "/auth/login/kakao",
      "/auth/email/send",
      "/auth/email/verify",
      "/members/check-email",
      "/members/signup",
      "/members/kakao",
    ];

    // 현재 요청 URL이 public 엔드포인트인지 확인
    const isPublicEndpoint = publicEndpoints.some((endpoint) =>
      config.url?.includes(endpoint),
    );

    // public 엔드포인트가 아닌 경우에만 토큰 추가
    if (!isPublicEndpoint) {
      const { accessToken } = useAuthStore.getState();
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: 401 토큰 만료 처리
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 401 에러이고, 아직 재시도하지 않은 경우
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // 토큰 재발급 요청 (쿠키의 refreshToken 자동 전송됨)
        const { data } = await axios.post(
          "/api/v1/auth/refresh",
          {}, // Body 없음
          { withCredentials: true }, // 쿠키 전송 필수
        );

        if (data.code === "SUCCESS") {
          const { accessToken: newAccessToken } = data.data;

          // 새 Access Token 저장 (Refresh Token은 쿠키에 자동 갱신됨)
          useAuthStore.getState().setAccessToken(newAccessToken);

          // 실패했던 요청에 새 토큰 적용 후 재시도
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // 재발급 실패 시 로그아웃
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);
