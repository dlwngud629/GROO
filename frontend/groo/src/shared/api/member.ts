import { api } from "./base";
import type { ApiResponse } from "./base"; //

/** 일반 회원가입 요청 데이터 */
export interface SignupRequest {
  email: string;
  password?: string;
  nickname: string;
  birthDate: string; // YYYY-MM-DD
  gender: "MALE" | "FEMALE"; // 명세서 기준
  region: string;
  city: string;
  profileImageUrl: string | null;
}

export const memberApi = {
  /** [일반 회원가입] POST /api/v1/members */
  signup: async (signupData: SignupRequest): Promise<ApiResponse<any>> => {
    const response = await api.post("/members", signupData);
    return response.data;
  },

  /** [닉네임 중복 확인] GET /api/v1/members/check-nickname */
  checkNickname: async (nickname: string): Promise<ApiResponse<boolean>> => {
    const response = await api.get("/members/check-nickname", {
      params: { nickname },
    });
    return response.data;
  },

  /** [이메일 중복 확인] GET /api/v1/members/check-email */
  checkEmail: async (
    email: string,
  ): Promise<ApiResponse<{ isDuplicated: boolean }>> => {
    const response = await api.get("/members/check-email", {
      params: { email },
    });
    return response.data;
  },

  /** [카카오 회원가입] POST /api/v1/members/signup/kakao */
  signupWithKakao: async (
    signupData: SignupRequest & { accessToken: string },
  ): Promise<ApiResponse<any>> => {
    const response = await api.post("/members/signup/kakao", signupData);
    return response.data;
  },

  /**
   * [내 정보 조회] GET /api/v1/members/me
   * 설명: 마이페이지 등에서 보여줌 상세 정보 (마일리지, 지역, 도시 등).
   * 참고: 단순 로그인 검증은 GET /api/v1/auth/me 사용
   */
  getMe: async (): Promise<ApiResponse<any>> => {
    const response = await api.get("/members/me");
    return response.data;
  },

  /** [내 정보 수정] PATCH /api/v1/members/me */
  updateMe: async (
    data: Partial<SignupRequest>,
  ): Promise<ApiResponse<null>> => {
    const response = await api.patch("/members/me", data);
    return response.data;
  },

  /** [회원 탈퇴] DELETE /api/v1/members/me */
  withdraw: async (password?: string): Promise<ApiResponse<null>> => {
    const response = await api.delete("/members/me", { data: { password } });
    return response.data;
  },
};
