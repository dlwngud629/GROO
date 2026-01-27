<<<<<<< HEAD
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
=======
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
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
      params: { nickname },
    });
    return response.data;
  },

<<<<<<< HEAD
  /** [이메일 중복 확인] GET /api/v1/members/check-email */
  checkEmail: async (email: string): Promise<ApiResponse<boolean>> => {
    const response = await api.get("/members/check-email", {
=======
  /** 이메일 중복 확인 (GET /api/v1/members/check-email) */
  checkEmail: async (email: string): Promise<ApiResponse<boolean>> => {
    const response = await api.get(`/members/check-email`, {
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
      params: { email },
    });
    return response.data;
  },

<<<<<<< HEAD
  /** [카카오 회원가입] POST /api/v1/members/signup/kakao */
  signupWithKakao: async (
    signupData: SignupRequest & { accessToken: string },
  ): Promise<ApiResponse<any>> => {
    const response = await api.post("/members/signup/kakao", signupData);
=======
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
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
    return response.data;
  },
};
