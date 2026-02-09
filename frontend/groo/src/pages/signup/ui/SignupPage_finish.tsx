// 회원가입 완료 페이지
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { PartyPopper } from "lucide-react";
import Button from "../../../shared/ui/Button/Button";
import { RotatingEarth } from "../../main/ui/components/RotatingEarth";

const SignupPage_finish = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isKakao = location.state?.isKakao;

  const handleConfirm = () => {
    navigate(isKakao ? "/main/parent" : "/login");
  };

  return (
    <div className="relative flex flex-col min-h-[100dvh] bg-[#F9F5F0] max-w-[450px] mx-auto font-nanum overflow-hidden">
      {/* Cloud Background */}
      <RotatingEarth />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-8">
        <div className="mb-10 animate-bounce">
          <div className="w-28 h-28 rounded-[40px] bg-[#E6F5EB] flex items-center justify-center text-[#A3C68C] shadow-lg shadow-[#A3C68C]/20 border-4 border-white">
            <PartyPopper size={56} strokeWidth={2.5} />
          </div>
        </div>

        <h2 className="text-3xl font-black text-[#5D564E] text-center mb-4 tracking-tighter">
          축하합니다!
        </h2>
        <p className="text-[17px] font-black text-[#A3C68C] text-center mb-6 tracking-tight">
          그루의 가족이 되셨어요.
        </p>
        
        <div className="bg-white/60 backdrop-blur-md rounded-[32px] p-6 border border-white shadow-sm w-full">
          <p className="text-[#8B7E74] text-center text-[13px] font-bold leading-relaxed whitespace-pre-line">
            {isKakao 
              ? "카카오 계정으로 자동 로그인되었어요.\n지금 바로 소중한 아이와 함께\n그루를 시작해보세요!"
              : "가입하신 이메일로 로그인을 진행하면\n그루의 모든 서비스를 이용할 수 있어요."}
          </p>
        </div>
      </div>

      <div className="relative z-10 px-8 pb-10">
        <Button
          variant="primary"
          size="full"
          onClick={handleConfirm}
          className="h-[60px] rounded-[30px] font-black text-lg bg-[#5D564E] shadow-xl shadow-[#5D564E]/20 active:scale-95 transition-all"
        >
          {isKakao ? "그루 시작하기" : "로그인하러 가기"}
        </Button>
      </div>
    </div>
  );
};

export default SignupPage_finish;

