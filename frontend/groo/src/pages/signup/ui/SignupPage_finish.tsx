// 회원가입 - 회원가입 완료 페이지
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import Button from "../../../shared/ui/Button/Button";

const SignupPage_finish = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isKakao = location.state?.isKakao;

  const handleConfirm = () => {
    navigate(isKakao ? "/main/parent" : "/login");
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto font-nanum">
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="mb-10 animate-bounce">
          <CheckCircle size={100} className="text-green-500" strokeWidth={2} />
        </div>

        <h2 className="text-3xl font-extrabold text-gray-800 text-center mb-4">
          축하합니다!
        </h2>
        <p className="text-lg font-bold text-green-500 text-center mb-2">
          회원가입이 완료되었습니다.
        </p>
        <p className="text-gray-500 text-center text-sm font-medium">
          {isKakao 
            ? "카카오 계정으로 자동 로그인되었습니다.\n지금 바로 서비스를 이용해보세요." 
            : "가입하신 이메일로 로그인을 진행해주세요."}
        </p>
      </div>

      <div className="pt-4">
        <Button
          variant="primary"
          size="full"
          onClick={handleConfirm}
        >
          {isKakao ? "Groo 시작하기" : "로그인 하러 가기"}
        </Button>
      </div>
    </div>
  );
};

export default SignupPage_finish;
