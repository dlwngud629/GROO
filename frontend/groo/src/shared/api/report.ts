import { api } from "./base";
import type { ApiResponse } from "./base";

/** 리포트 아이템 데이터 타입 */
export interface ReportItem {
  reportId: number;
  memberId: number;
  reportDate: string; // YYYY-MM-DD
  emotionScore: number;
  topPost: string | null;
  event: string | null;
  subsidy: string | null;
  subsidyUrl: string | null;
  summary: string;
}

/** 리포트 목록 조회 응답 타입 */
export interface ReportListResponse {
  items: ReportItem[];
}

/** 리포트 요약 데이터 타입 (기존 호환성 유지) */
export interface ReportSummary {
  date: string;
  childName: string;
  status: string;
  keywords: string[];
  insight?: string;
  tip?: string;
  description?: string;
}

/** 월별 리포트 데이터 타입 */
export interface MonthlyReport {
  year: string;
  month: string;
  reports: { [day: number]: ReportSummary };
}

export const reportApi = {
  /** [리포트 목록 조회] GET /api/v1/reports/{memberId} */
  getReportsByMember: async (
    memberId: number,
  ): Promise<ApiResponse<ReportListResponse>> => {
    const response = await api.get(`/reports/${memberId}`);
    return response.data;
  },

  /** [데일리 리포트 조회] GET /api/v1/reports/daily (기존 호환성 유지) */
  getDailyReport: async (date: string): Promise<ApiResponse<ReportSummary>> => {
    const response = await api.get("/reports/daily", {
      params: { date },
    });
    return response.data;
  },

  /** [먼슬리 리포트 조회] GET /api/v1/reports/monthly */
  getMonthlyReport: async (
    year: string,
    month: string,
  ): Promise<ApiResponse<MonthlyReport>> => {
    const response = await api.get("/reports/monthly", {
      params: { year, month },
    });
    return response.data;
  },
};
