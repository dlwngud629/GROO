// 회원가입 - 회원가입 완료 페이지
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle } from "lucide-react";

const SignupPage_finish = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isKakao = location.state?.isKakao;

  const handleConfirm = () => {
    if (isKakao) {
      // 카카오 가입자는 이미 로그인 상태이므로 메인으로 이동
      navigate("/main/parent");
    } else {
      // 일반 가입자는 로그인 페이지로 이동하여 로그인 유도
      navigate("/login");
    }
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto font-nanum">
      {/* 중앙 컨텐츠 */}
      <div className="flex-1 flex flex-col items-center justify-center">
        {/* 체크 아이콘 */}
        <div className="mb-12">
          <CheckCircle
            size={120}
            className="text-groo-green-1"
            strokeWidth={1.5}
          />
        </div>

        {/* 완료 메시지 */}
        <h2 className="text-[24px] font-bold text-groo-green-1 text-center mb-2">
          회원가입이 완료되었습니다.
        </h2>
        {isKakao && (
          <p className="text-gray-500 text-center">
            카카오 계정으로 자동 로그인되었습니다.
          </p>
        )}
      </div>

      {/* 하단 버튼 */}
      <button
        onClick={handleConfirm}
        className="w-full h-16 rounded-full font-bold text-[18px] border border-groo-green-1 text-groo-green-1 active:bg-groo-green-1 active:text-white transition-all"
      >
        {isKakao ? "Groo 시작하기" : "로그인 하러 가기"}
      </button>
    </div>
  );
};

export default SignupPage_finish;
