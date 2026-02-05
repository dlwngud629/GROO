import { api } from "./base";
import type { ApiResponse } from "./base";

export interface ChildData {
  childId: number;
  nickname: string;
  birthDate: string;
  gender: "M" | "F";
  profileImageUrl: string | null; // 가이드 명세에 맞게 변경
}

export interface ChildDetail extends ChildData {
  gender: "M" | "F";
  createdAt: string;
}

export interface CreateChildRequest {
  nickname: string;
  birthDate: string;
  gender: "M" | "F";
  profileImageUrl: string | null; // 가이드 명세에 맞게 변경
}

export interface UpdateChildRequest {
  nickname?: string;
  birthDate?: string;
  gender?: "M" | "F";
  profileImageUrl?: string | null;
  avatarUrl?: string | null;
}

export const childApi = {
  /** [아이 목록 조회] GET /api/v1/children */
  getChildren: async (): Promise<ApiResponse<ChildData[]>> => {
    const response = await api.get("/children");
    return response.data;
  },

  /** [아이 상세 조회] GET /api/v1/children/{childId} */
  getChild: async (childId: number): Promise<ApiResponse<ChildDetail>> => {
    const response = await api.get(`/children/${childId}`);
    return response.data;
  },

  /** [아이 추가] POST /api/v1/children */
  createChild: async (
    data: CreateChildRequest,
  ): Promise<ApiResponse<{ childId: number }>> => {
    const response = await api.post("/children", data);
    return response.data;
  },

  /** [아이 정보 수정] PATCH /api/v1/children/{childId} */
  updateChild: async (
    childId: number,
    data: UpdateChildRequest,
  ): Promise<ApiResponse<null>> => {
    const response = await api.patch(`/children/${childId}`, data);
    return response.data;
  },

  /** [아이 삭제] DELETE /api/v1/children/{childId} */
  deleteChild: async (childId: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`/children/${childId}`);
    return response.data;
  },
};
