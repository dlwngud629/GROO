import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import kakaoIcon from "../assets/kakao.png";
import emailIcon from "../assets/email.png";

const LoginChoosePage = () => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
      className="fixed inset-0 bg-white flex flex-col items-center justify-center overflow-hidden touch-none font-nanum"
    >
      <div className="relative w-full max-w-[450px] h-full flex flex-col items-center justify-center">
        {/* 1. 나무 밑동 로고 */}
        <img
          src="/Logo.png"
          alt="Groo Logo"
          className="w-[89px] object-contain"
        />

        {/* 2. 버튼 영역: PC에서도 자연스럽도록 max-w 적용 */}
        <div
          className="absolute w-full px-8 flex flex-col items-center gap-3"
          style={{ transform: "translateY(120px)" }}
        >
          {/* 카카오 버튼 */}
          <button className="w-full max-w-[280px] h-[44px] rounded-[8px] border-none text-white text-[14px] font-medium flex items-center justify-center bg-groo-brown-1 shadow-sm transition-all hover:brightness-110 active:scale-[0.98]">
            <div className="flex items-center w-[180px]">
              <div className="w-8 flex justify-start">
                <img
                  src={kakaoIcon}
                  alt="Kakao"
                  className="w-[18px] h-[18px] object-contain"
                />
              </div>
              <span className="flex-1 text-left">카카오톡으로 시작하기</span>
            </div>
          </button>

          {/* 이메일 버튼 */}
          <button
            onClick={() => navigate("/login")}
            className="w-full max-w-[280px] h-[44px] rounded-[8px] border-none text-white text-[14px] font-medium flex items-center justify-center bg-groo-brown-1 shadow-sm transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <div className="flex items-center w-[180px]">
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

        {/* 3. 하단 글자 로고 */}
        <div className="absolute bottom-10">
          <img
            src="/Logo_groo.png"
            alt="Groo"
            className="w-[90px] object-contain"
          />
        </div>
      </div>
    </motion.div>
  );
};

export default LoginChoosePage;
