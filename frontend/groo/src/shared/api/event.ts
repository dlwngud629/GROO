import { api } from "./base";
import type { ApiResponse } from "./base";

/** 일정 데이터 타입 */
export interface Event {
  eventId: number;
  memberId: number;
  eventDate: string; // YYYY-MM-DD 형식
  eventText: string;
}

/** 일정 목록 응답 타입 */
export interface EventListResponse {
  items: Event[];
}

/** 일정 등록 요청 타입 */
export interface CreateEventRequest {
  eventDate: string; // YYYY-MM-DD 형식
  eventText: string;
}

/** 일정 수정 요청 타입 */
export interface UpdateEventRequest {
  eventDate: string; // YYYY-MM-DD 형식
  eventText: string;
}

/** 일정 등록 응답 타입 */
export interface CreateEventResponse {
  eventId: number;
}

export const eventApi = {
  /** [일정 목록 조회] GET /api/v1/members/{memberId}/events?month=YYYY-MM */
  getEvents: async (
    memberId: number,
    month: string,
  ): Promise<ApiResponse<EventListResponse>> => {
    const response = await api.get(`/members/${memberId}/events`, {
      params: { month },
    });
    return response.data;
  },

  /** [일정 등록] POST /api/v1/members/{memberId}/events */
  createEvent: async (
    memberId: number,
    data: CreateEventRequest,
  ): Promise<ApiResponse<CreateEventResponse>> => {
    const response = await api.post(`/members/${memberId}/events`, data);
    return response.data;
  },

  /** [일정 수정] PATCH /api/v1/events/{eventId} */
  updateEvent: async (
    eventId: number,
    data: UpdateEventRequest,
  ): Promise<ApiResponse<null>> => {
    const response = await api.patch(`/events/${eventId}`, data);
    return response.data;
  },

  /** [일정 삭제] DELETE /api/v1/events/{eventId} */
  deleteEvent: async (eventId: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`/events/${eventId}`);
    return response.data;
  },
};
