import { create } from "zustand";

export interface UserInfo {
  memberId: number;
  email: string;
  nickname: string;
  userName: string;
  birthDate: string;
  gender: "M" | "F";
  region: string;
  city: string;
  profileImageUrl: string | null;
  socialLoginYn: boolean;
  mileage?: number; // UI에 필요하여 추가 (API 명세 확인 필요)
}

interface AuthState {
  accessToken: string | null;
  user: UserInfo | null;
  isAuthenticated: boolean;

  setAccessToken: (token: string | null) => void;
  setUser: (user: UserInfo | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null, // 초기값 null
  isAuthenticated: false,

  setAccessToken: (token) =>
    set({ accessToken: token, isAuthenticated: !!token }),
  setUser: (user) => set({ user }),
  logout: () => set({ accessToken: null, user: null, isAuthenticated: false }),
}));
