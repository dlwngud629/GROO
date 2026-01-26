import React from "react";
import { motion } from "framer-motion";
import kakaoIcon from "../assets/kakao.png";
import emailIcon from "../assets/email.png";

const LoginPage = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="fixed inset-0 bg-white overflow-hidden touch-none"
    >
      {/* 1. 중앙 나무 밑동 로고 (지정 좌표 적용) */}
      <img
        src="/Logo.png"
        alt="Groo Logo"
        className="absolute left-[162px] top-[384px] w-[89px]"
      />

      {/* 2. 로그인 버튼 영역 (피그마 좌표 반영) */}
      <div className="absolute left-[94px] top-[508px] w-[225px] flex flex-col">
        {/* 카카오 로그인 버튼 */}
        <button className="w-full h-[54px] rounded-xl border-none text-white text-[14px] font-semibold flex items-center justify-center cursor-pointer shadow-[0_4px_10px_rgba(0,0,0,0.15)] bg-[#4A443F]">
          <img
            src={kakaoIcon}
            alt="Kakao"
            className="w-[20px] h-[20px] mr-2 object-contain"
          />
          카카오톡으로 시작하기
        </button>
        {/* 이메일 로그인 버튼 */}
        <button className="w-full h-[54px] rounded-xl border-none text-white text-[14px] font-semibold flex items-center justify-center cursor-pointer shadow-[0_4px_10px_rgba(0,0,0,0.15)] bg-[#5D564E] mt-3">
          <img
            src={emailIcon}
            alt="email"
            className="w-[26px] h-[26px] mr-9 object-contain"
          />
          이메일로 시작하기
        </button>
      </div>

      {/* 3. 최하단 Groo 글자 로고 (지정 좌표 혹 은 하단 고정) */}
      <img
        src="/Logo_groo.png"
        alt="Groo"
        className="absolute left-[163px] top-[858px] w-[90px]"
      />
    </motion.div>
  );
};

export default LoginPage;
