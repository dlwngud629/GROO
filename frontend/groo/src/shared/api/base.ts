import axios from "axios";
import { useAuthStore } from "../../entities/user/model/store";
import { emitNetworkErrorEvent } from "../lib/networkEvents";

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

const getRequestPath = (url?: string) => {
  if (!url) return "";
  try {
    const parsed = new URL(url, BASE_URL);
    return parsed.pathname;
  } catch {
    return url;
  }
};

const PUBLIC_ENDPOINT_PATTERNS = [
  /^(\/api\/v1)?\/auth\/login$/,
  /^(\/api\/v1)?\/auth\/login\/kakao$/,
  /^(\/api\/v1)?\/auth\/refresh$/,
  /^(\/api\/v1)?\/auth\/email\/send$/,
  /^(\/api\/v1)?\/auth\/email\/verify$/,
  /^(\/api\/v1)?\/members$/,
  /^(\/api\/v1)?\/members\/kakao$/,
  /^(\/api\/v1)?\/members\/check-email$/,
  /^(\/api\/v1)?\/members\/check-nickname$/,
  /^(\/api\/v1)?\/members\/password\/reset\/request$/,
  /^(\/api\/v1)?\/members\/password\/reset\/verify$/,
  /^(\/api\/v1)?\/members\/password\/reset$/,
  /^(\/api\/v1)?\/files\/upload$/,
];

const isPublicEndpoint = (url?: string) => {
  const path = getRequestPath(url);
  return PUBLIC_ENDPOINT_PATTERNS.some((pattern) => pattern.test(path));
};

let refreshAccessTokenPromise: Promise<string | null> | null = null;

const requestNewAccessToken = async (): Promise<string | null> => {
  if (refreshAccessTokenPromise) {
    return refreshAccessTokenPromise;
  }

  refreshAccessTokenPromise = axios
    .post(
      `${BASE_URL.replace(/\/$/, "")}/auth/refresh`,
      {},
      { withCredentials: true },
    )
    .then(({ data }) => {
      if (data?.code !== "SUCCESS" || !data?.data?.accessToken) {
        return null;
      }
      const newAccessToken = data.data.accessToken as string;
      useAuthStore.getState().setAccessToken(newAccessToken);
      return newAccessToken;
    })
    .catch(() => null)
    .finally(() => {
      refreshAccessTokenPromise = null;
    });

  return refreshAccessTokenPromise;
};

// Request Interceptor: AccessToken 주입
api.interceptors.request.use(
  (config) => {
    // public 엔드포인트가 아닌 경우에만 토큰 추가
    if (!isPublicEndpoint(config.url)) {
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
    const originalRequest = error?.config;
    if (!error?.response) {
      emitNetworkErrorEvent();
    }
    if (!originalRequest) {
      return Promise.reject(error);
    }

    const requestPath = getRequestPath(originalRequest.url);
    const isRefreshRequest = /^(\/api\/v1)?\/auth\/refresh$/.test(requestPath);

    // 401 에러이고, 아직 재시도하지 않은 경우
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isRefreshRequest &&
      !isPublicEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true;

      const newAccessToken = await requestNewAccessToken();

      if (newAccessToken) {
        // 실패했던 요청에 새 토큰 적용 후 재시도
        if (!originalRequest.headers) {
          originalRequest.headers = {};
        }
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      }

      // 재발급 실패 시 로그아웃
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  },
);
