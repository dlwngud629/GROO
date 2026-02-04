import { api } from "./base";
import type { ApiResponse } from "./base";

/** 로그인 성공 시 반환되는 토큰 구조 */
interface TokenData {
  accessToken: string;
  refreshToken: string;
  grantType: string;
  email?: string; // 카카오 미가입자 식별용
}

export const authApi = {
  /** * [일반 로그인] POST /api/v1/auth/login
   *
   */
  loginWithEmail: async (
    email: string,
    password: string,
  ): Promise<ApiResponse<TokenData>> => {
    // 명세서 규격: JSON Body에 email, password 담아 전송
    const response = await api.post("/auth/login", { email, password });
    return response.data;
  },

  /** * [카카오 로그인 확인] POST /api/v1/auth/login/kakao
   *
   */
  loginWithKakao: async (
    kakaoToken: string,
  ): Promise<ApiResponse<TokenData>> => {
    const response = await api.post("/auth/login/kakao", {
      accessToken: kakaoToken,
    });
    return response.data;
  },

  /**
   * [현재 로그인한 사용자 정보 조회] GET /api/v1/auth/me
   * 설명: 토큰이 유효한지 확인하고, 최소한의 사용자 정보를 받아오는 용도.
   * App 초기화 단계에서 사용 권장.
   * 참고: 마이페이지 등 상세 정보는 GET /api/v1/members/me 사용
   */
  getCurrentUser: async (): Promise<ApiResponse<any>> => {
    const response = await api.get("/auth/me");
    return response.data;
  },
  /** [이메일 인증코드 전송] POST /api/v1/auth/email/send */
  sendEmailCode: async (email: string): Promise<ApiResponse<null>> => {
    const response = await api.post("/auth/email/send", { email });
    return response.data;
  },

  /** [이메일 인증코드 검증] POST /api/v1/auth/email/verify */
  verifyEmailCode: async (
    email: string,
    code: string,
  ): Promise<ApiResponse<null>> => {
    const response = await api.post("/auth/email/verify", { email, code });
    return response.data;
  },

  /** [로그아웃] POST /api/v1/auth/logout */
  logout: async (): Promise<ApiResponse<null>> => {
    const response = await api.post("/auth/logout");
    return response.data;
  },

  /** [토큰 재발급] POST /api/v1/auth/refresh */
  refreshToken: async (): Promise<ApiResponse<TokenData>> => {
    const response = await api.post("/auth/refresh");
    return response.data;
  },
};
