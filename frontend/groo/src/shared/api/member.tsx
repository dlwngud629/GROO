// src/shared/api/member.ts
import { api } from "./base";
import type { ApiResponse } from "./base";

export interface KakaoSignupRequest {
  accessToken: string;
  email: string;
  nickname: string;
  birthDate: string; // YYYY-MM-DD
  gender: "M" | "F";
  region: string;
  city: string;
}

export const memberApi = {
  /** 카카오 회원가입 (POST /api/v1/members/signup/kakao) */
  signupWithKakao: async (
    signupData: KakaoSignupRequest,
  ): Promise<ApiResponse<{ memberId: number }>> => {
    const response = await api.post("/members/signup/kakao", signupData);
    return response.data; // 성공 시 201 응답
  },

  /** 닉네임 중복 확인 (GET /api/v1/members/check-nickname) */
  checkNickname: async (nickname: string): Promise<ApiResponse<boolean>> => {
    const response = await api.get(`/members/check-nickname`, {
      params: { nickname },
    });
    return response.data;
  },

  /** 이메일 중복 확인 (GET /api/v1/members/check-email) */
  checkEmail: async (email: string): Promise<ApiResponse<boolean>> => {
    const response = await api.get(`/members/check-email`, {
      params: { email },
    });
    return response.data;
  },

  /** 아이 목록 조회 (GET /api/v1/children) */
  getChildren: async (): Promise<
    ApiResponse<
      {
        id: number;
        name: string;
        age: number;
        reportCount: number;
        character: string;
      }[]
    >
  > => {
    const response = await api.get("/children");
    return response.data;
  },
};
