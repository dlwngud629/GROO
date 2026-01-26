import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SplashPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/home");
    }, 2000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-white z-[9999] overflow-hidden touch-none">
      {/* 나무 밑동 로고 이미지 */}
      <img src="/Logo.png" alt="Groo Logo" className="w-20 mb-[15px]" />
      {/* Groo 글자 로고 이미지 */}
      <img src="/Logo_groo.png" alt="Groo" className="w-20" />
    </div>
  );
};

export default SplashPage;
