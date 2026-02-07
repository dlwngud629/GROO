import { api } from "./base";
import type { ApiResponse } from "./base"; //

/** 일반 회원가입 요청 데이터 */
export interface SignupRequest {
  email: string;
  password?: string;
  nickname: string;
  birthDate: string; // YYYY-MM-DD
  gender: "M" | "F"; // 백엔드 기준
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
  checkNickname: async (
    nickname: string,
  ): Promise<ApiResponse<{ isDuplicated?: boolean } | {}>> => {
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

  /** [카카오 회원가입] POST /api/v1/members/kakao */
  signupWithKakao: async (
    signupData: Omit<SignupRequest, "password"> & { providerId: string },
  ): Promise<ApiResponse<any>> => {
    const response = await api.post("/members/kakao", signupData);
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

  /** [프로필 이미지 업로드] POST /api/v1/files/upload */
  uploadProfileImage: async (
    file: File,
  ): Promise<ApiResponse<{ url: string }>> => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post("/files/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  /** [비밀번호 재설정 요청] POST /api/v1/members/password/reset/request */
  requestPasswordReset: async (email: string): Promise<ApiResponse<null>> => {
    const response = await api.post("/members/password/reset/request", {
      email,
    });
    return response.data;
  },

  /** [비밀번호 재설정 코드 검증] POST /api/v1/members/password/reset/verify */
  verifyPasswordResetCode: async (
    email: string,
    code: string,
  ): Promise<ApiResponse<null>> => {
    const response = await api.post("/members/password/reset/verify", {
      email,
      code,
    });
    return response.data;
  },

  /** [비밀번호 재설정 완료] PATCH /api/v1/members/password/reset */
  resetPassword: async (
    email: string,
    newPassword: string,
  ): Promise<ApiResponse<null>> => {
    const response = await api.patch("/members/password/reset", {
      email,
      newPassword,
    });
    return response.data;
  },

  /** [비밀번호 변경 (로그인 상태)] PATCH /api/v1/members/me/password */
  changePassword: async (
    currentPassword: string,
    newPassword: string,
  ): Promise<ApiResponse<null>> => {
    const response = await api.patch("/members/me/password", {
      currentPassword,
      newPassword,
    });
    return response.data;
  },
};
