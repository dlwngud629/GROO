// src/pages/splash/ui/SplashPage.tsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuthStore } from "../../../entities/user/model/store";

const SplashPage = () => {
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  useEffect(() => {
    if (!hasHydrated) return;

    const timer = setTimeout(() => {
      // 인증 상태는 auth-store를 기준으로 판단
      const isLogin = Boolean(accessToken);
      navigate(isLogin ? "/main/parent" : "/login");
    }, 2000); // 2초 후 이동

    return () => clearTimeout(timer);
  }, [accessToken, hasHydrated, navigate]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }} // 사라질 때 효과
      transition={{ duration: 0.5 }}
      className="fixed inset-0 bg-white z-[9999] flex flex-col items-center justify-center overflow-hidden touch-none"
    >
      {/* 1. 나무 밑동 로고: 부모의 justify-center에 의해 화면 정중앙에 위치 */}
      <img
        src="/Logo.png"
        alt="Groo Logo"
        className="w-[89px] object-contain"
      />

      {/* 2. Groo 글자 로고: absolute를 사용하여 밑동 로고의 정중앙 위치를 방해하지 않음 */}
      <img
        src="/Logo_groo.png"
        alt="Groo"
        className="absolute w-[87px] object-contain"
        style={{ transform: "translateY(65px)" }} // 밑동 로고 중심으로부터 아래로 이동
      />
    </motion.div>
  );
};

export default SplashPage;
