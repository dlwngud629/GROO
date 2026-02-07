import { api } from "./base";
import type { ApiResponse } from "./base";

/** 정책 데이터 인터페이스 */
export interface Policy {
  policyId: number;
  title: string;
  content: string;
  category: string;
  regionCode: string;
  regionName: string;
  minAge: number;
  maxAge: number;
  startDate?: string | null;
  endDate?: string | null;
  detailUrl?: string;
  externalId?: string;
  createdAt?: string;
  isScrapped: boolean;
}

/** 정책 목록 조회 요청 파라미터 */
export interface PolicyListParams {
  region?: string;
  category?: string;
  keyword?: string;
  page?: number;
  size?: number;
  sort?: "latest" | "deadline";
}

/** 정책 목록 응답 */
export interface PolicyListResponse {
  content: Policy[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
}

export const policyApi = {
  /** [정책 전체 조회] GET /api/v1/policies */
  getPolicies: async (
    params: PolicyListParams = {},
  ): Promise<ApiResponse<PolicyListResponse>> => {
    const response = await api.get("/policies", { params });
    return response.data;
  },

  /** [정책 상세 조회] GET /api/v1/policies/{policyId} */
  getPolicyDetail: async (policyId: number): Promise<ApiResponse<Policy>> => {
    const response = await api.get(`/policies/${policyId}`);
    return response.data;
  },

  /** [맞춤 정책 추천] GET /api/v1/policies/recommend */
  getRecommendedPolicies: async (
    params: Pick<PolicyListParams, "page" | "size"> = { page: 0, size: 10 },
  ): Promise<ApiResponse<PolicyListResponse>> => {
    const response = await api.get("/policies/recommend", { params });
    return response.data;
  },
};
