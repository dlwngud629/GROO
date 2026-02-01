import { api } from "./base";
import type { ApiResponse } from "./base";

export const mileageApi = {
  /** [마일리지 차감] POST /api/v1/mileage/deduct */
  deduct: async (amount: number): Promise<ApiResponse<{ mileage: number }>> => {
    const response = await api.post("/mileage/deduct", { amount });
    return response.data;
  },

  /** [마일리지 추가] POST /api/v1/mileage/add */
  add: async (amount: number): Promise<ApiResponse<{ mileage: number }>> => {
    const response = await api.post("/mileage/add", { amount });
    return response.data;
  },
};
