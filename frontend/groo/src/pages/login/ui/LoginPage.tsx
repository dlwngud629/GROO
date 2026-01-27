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
      className="fixed inset-0 bg-white overflow-hidden touch-none font-nanum"
    >
      {/* 1. 중앙 로고 */}
      <img
        src="/Logo.png"
        alt="Groo Logo"
        className="absolute left-[162px] top-[384px] w-[89px]"
      />

      {/* 2. 로그인 버튼 영역 */}
      <div className="absolute left-[94px] top-[508px] w-[225px] flex flex-col gap-3">
        {/* 카카오 로그인 버튼 */}
        <button className="w-full h-[40px] rounded-[6px] border-none text-white text-[13px] font-regular flex items-center justify-center cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.1)] bg-groo-brown-1">
          <div className="flex items-center w-[160px]">
            {" "}
            {/* 내부 정렬용 컨테이너 */}
            <div className="w-8 flex justify-start">
              {" "}
              {/* 아이콘 영역 고정 */}
              <img
                src={kakaoIcon}
                alt="Kakao"
                className="w-[18px] h-[18px] object-contain"
              />
            </div>
            <span className="flex-1 text-left">카카오톡으로 시작하기</span>
          </div>
        </button>

        {/* 이메일 로그인 버튼 */}
        <button className="w-full h-[40px] rounded-[6px] border-none text-white text-[13px] font-regular flex items-center justify-center cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.1)] bg-groo-brown-1">
          <div className="flex items-center w-[160px]">
            <div className="w-8 flex justify-start">
              <img
                src={emailIcon}
                alt="email"
                className="w-[20px] h-[20px] object-contain"
              />
            </div>
            <span className="flex-1 text-left">이메일로 시작하기</span>
          </div>
        </button>
      </div>

      {/* 3. 하단 로고 */}
      <img
        src="/Logo_groo.png"
        alt="Groo"
        className="absolute left-[163px] top-[858px] w-[90px]"
      />
    </motion.div>
  );
};

export default LoginPage;
