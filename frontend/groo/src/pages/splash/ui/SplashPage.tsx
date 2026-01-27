// src/pages/splash/ui/SplashPage.tsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const SplashPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      const isLogin = localStorage.getItem("accessToken");
      navigate(isLogin ? "/main/parent" : "/loginChoose");
    }, 2000); // 테스트를 위해 2초로 조정 (필요시 10000으로 복구)

    return () => clearTimeout(timer);
  }, [navigate]);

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
