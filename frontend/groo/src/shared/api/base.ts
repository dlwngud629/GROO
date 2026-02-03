import axios from "axios";
import { useAuthStore } from "../../entities/user/model/store";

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
      const refreshToken = localStorage.getItem("refreshToken");

      if (!refreshToken) {
        // 리프레시 토큰이 없으면 로그아웃 처리
        useAuthStore.getState().logout();
        return Promise.reject(error);
      }

      try {
        // 토큰 재발급 요청 (순수 axios 사용)
        const { data } = await axios.post("/api/v1/auth/refresh", {
          refreshToken,
        });

        if (data.code === "SUCCESS") {
          const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
            data.data;

          // 새 토큰 저장
          useAuthStore.getState().setAccessToken(newAccessToken);
          localStorage.setItem("refreshToken", newRefreshToken);

          // 실패했던 요청에 새 토큰 적용 후 재시도
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // 재발급 실패 시 로그아웃
        useAuthStore.getState().logout();
        localStorage.removeItem("refreshToken");
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);
