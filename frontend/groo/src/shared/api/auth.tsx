import { api } from "./base";
import type { ApiResponse } from "./base";

/** 로그인 성공 시 반환되는 토큰 구조 */
interface TokenData {
  accessToken: string;
  refreshToken: string;
  grantType: string;
<<<<<<< HEAD
  email?: string; // 카카오 미가입자 식별용
}

export const authApi = {
  /** * [일반 로그인] POST /api/v1/auth/login
   *
=======
  email?: string; // 카카오 미가입자일 경우 응답에 포함됨
}

export const authApi = {
  /** * [이메일 로그인] POST /api/v1/auth/login
   * 사용자가 입력한 ID/PW로 직접 로그인 시도
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
   */
  loginWithEmail: async (
    email: string,
    password: string,
  ): Promise<ApiResponse<TokenData>> => {
<<<<<<< HEAD
    // 명세서 규격: JSON Body에 email, password 담아 전송
=======
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
    const response = await api.post("/auth/login", { email, password });
    return response.data;
  },

  /** * [카카오 로그인 확인] POST /api/v1/auth/login/kakao
<<<<<<< HEAD
   *
=======
   * 카카오 SDK에서 받은 토큰을 서버에 전달하여 가입 여부 확인
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
   */
  loginWithKakao: async (
    kakaoToken: string,
  ): Promise<ApiResponse<TokenData>> => {
    const response = await api.post("/auth/login/kakao", {
      accessToken: kakaoToken,
    });
    return response.data;
  },

  /** * [인증 정보 조회] GET /api/v1/auth/me
<<<<<<< HEAD
   *
=======
   * 현재 로그인된 사용자의 세션/토큰이 유효한지 확인
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
   */
  getCurrentUser: async (): Promise<ApiResponse<any>> => {
    const response = await api.get("/auth/me");
    return response.data;
  },
};
