import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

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
  mileage?: number;
}

interface AuthState {
  accessToken: string | null;
  user: UserInfo | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;
  isNightMode: boolean;

  setAccessToken: (token: string | null) => void;
  setUser: (user: UserInfo | null) => void;
  setHasHydrated: (value: boolean) => void;
  setIsNightMode: (value: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      user: null,
      isAuthenticated: false,
      hasHydrated: false,
      isNightMode: false,

      setAccessToken: (token) =>
        set({ accessToken: token, isAuthenticated: !!token }),
      setUser: (user) => set({ user }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
      setIsNightMode: (value) => set({ isNightMode: value }),
      logout: () => set({ accessToken: null, user: null, isAuthenticated: false }),
    }),
    {
      name: "auth-storage", // 로컬 스토리지에 저장될 키 이름
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
