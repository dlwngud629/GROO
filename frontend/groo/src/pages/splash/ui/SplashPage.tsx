import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const SplashPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      // 1. 로컬 스토리지에서 로그인 토큰 확인 (키 이름 차후 수정)
      const isLogin = localStorage.getItem("accessToken");

      if (isLogin) {
        // 로그인 상태면 홈으로 이동
        navigate("/home");
      } else {
        // 로그인 상태가 아니라면 로그인 선택 페이지로 이동
        navigate("/login");
      }
    }, 10000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="fixed inset-0 bg-white z-[9999] overflow-hidden touch-none">
      {/* 1. 나무 밑동 로고 이미지 (지정한 X, Y 좌표 적용) */}
      <img
        src="/Logo.png"
        alt="Groo Logo"
        className="absolute left-[162px] top-[384px] w-[89px]"
      />

      {/* 2. Groo 글자 로고 이미지 (밑동 로고 아래에 배치하기 위해 Y값 조정) */}
      <img
        src="/Logo_groo.png"
        alt="Groo"
        className="absolute left-[163px] top-[473px] w-[87px]"
      />
    </div>
  );
};

export default SplashPage;
