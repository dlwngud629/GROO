// shared/api/axios.ts
import axios from "axios";

export const axiosInstance = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
});
