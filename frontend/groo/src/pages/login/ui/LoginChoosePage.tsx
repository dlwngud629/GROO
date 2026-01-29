import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import kakaoIcon from "../assets/kakao.png";
import emailIcon from "../assets/email.png";
import { authApi } from "../../../shared/api/auth";

const LoginChoosePage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  /**
   * 카카오 로그인 버튼 핸들러
   */
  const handleKakaoLogin = async () => {
    if (isLoading) return; // 중복 요청 방지
    setIsLoading(true);

    try {
      // 1. 카카오 SDK 인증 후 토큰 획득 (실제 연동 지점)
      const kakaoAccessToken = "kakao_access_token_here";

      // 2. Groo 서버에 해당 토큰으로 가입 여부 조회
      const response = await authApi.loginWithKakao(kakaoAccessToken);

      if (response.code === "SUCCESS") {
        // [기존 회원] 토큰 저장 후 홈으로 이동
        localStorage.setItem("refreshToken", response.data.refreshToken);
        navigate("/home");
      } else if (response.code === "KAKAO_NEED_SIGNUP") {
        // [신규 회원] 회원가입 페이지로 데이터(이메일, 토큰)를 들고 이동
        navigate("/signup", {
          state: {
            email: response.data.email,
            accessToken: kakaoAccessToken,
          },
        });
      }
    } catch (error: any) {
      // 서버 에러 응답(401, 500 등) 처리
      alert(error.response?.data?.message || "카카오 로그인 실패");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-white flex flex-col items-center justify-center font-nanum"
    >
      <div className="relative w-full max-w-[450px] h-full flex flex-col items-center justify-center">
        <img src="/Logo.png" alt="Groo" className="w-[89px]" />

        {/* 버튼 배치 영역 */}
        <div className="absolute w-full px-8 flex flex-col items-center gap-3 transform translate-y-[120px]">
          {/* 카카오 로그인 버튼 */}
          <button
            onClick={handleKakaoLogin}
            disabled={isLoading}
            className="w-full max-w-[225px] h-[44px] rounded-[8px] bg-groo-brown-1 text-white text-[14px] flex items-center justify-center"
          >
            <div className="flex items-center w-[180px]">
              <img src={kakaoIcon} alt="K" className="w-[18px] mr-5" />
              <span className="flex-1 text-left">
                {isLoading ? "인증 중..." : "카카오톡으로 시작하기"}
              </span>
            </div>
          </button>

          {/* 일반 이메일 로그인 페이지 이동 버튼 */}
          <button
            onClick={() => navigate("/login")}
            className="w-full max-w-[225px] h-[44px] rounded-[8px] bg-groo-brown-1 text-white text-[14px] flex items-center justify-center"
          >
            <div className="flex items-center w-[180px]">
              <img src={emailIcon} alt="E" className="w-[20px] mr-5" />
              <span className="flex-1 text-left">이메일로 시작하기</span>
            </div>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default LoginChoosePage;
