import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../../features/auth/model/useAuth";
import Modal from "../../../shared/ui/Modal/Modal";
import Input from "../../../shared/ui/Input/Input";
import Button from "../../../shared/ui/Button/Button";
import kakaoIcon from "../assets/kakao.png";

const LoginPage = () => {
  const navigate = useNavigate();
  const { isLoading, isSdkReady, handleKakaoLogin, handleEmailLogin } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  const onLogin = async () => {
    if (!email || !password || isLoading) return;
    try {
      await handleEmailLogin(email, password);
    } catch (error: any) {
      const msg = error.response?.data?.message || "아이디 또는 비밀번호를 확인해주세요.";
      showAlert(msg);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white font-nanum relative">
      {/* 화면 전체를 막는 투명 오버레이 (isLoading 시에만 나타남) */}
      {isLoading && <div className="absolute inset-0 z-[100] cursor-wait" />}

      <div className={`flex-1 flex flex-col max-w-[400px] w-full mx-auto px-6 py-8 transition-opacity duration-300 ${isLoading ? 'opacity-60' : 'opacity-100'}`}>
        <Modal
          isOpen={isModalOpen}
          message={modalMessage}
          onClose={() => setIsModalOpen(false)}
        />

        <div className="mt-16 mb-10 text-center">
          <img src="/Logo.png" alt="Groo" className="w-20 mx-auto mb-5" />
          <h1 className="text-2xl font-bold text-[#50483d]">그루 로그인</h1>
          <p className="text-gray-400 text-sm mt-2 font-medium">
            가입하신 계정으로 로그인을 진행해주세요.
          </p>
        </div>

        <div className="space-y-4">
          <Input
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
          />
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            rightElement={
              <button 
                onClick={() => setShowPassword(!showPassword)} 
                className="text-gray-400 p-1"
                disabled={isLoading}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            }
          />
          
          <div className="pt-2">
            <Button
              variant="primary"
              size="full"
              onClick={onLogin}
              disabled={isLoading || !email || !password}
            >
              {isLoading ? "로그인 중..." : "로그인"}
            </Button>
          </div>

          <div className="flex items-center py-2">
            <div className="flex-1 h-px bg-gray-100"></div>
            <span className="px-3 text-gray-300 text-xs font-bold">또는</span>
            <div className="flex-1 h-px bg-gray-100"></div>
          </div>

          <Button
            variant="kakao"
            size="full"
            onClick={handleKakaoLogin}
            disabled={isLoading || !isSdkReady}
            leftIcon={isLoading ? null : <img src={kakaoIcon} alt="K" className="w-5" />}
          >
            {isLoading ? "카카오 로그인 중..." : "카카오톡으로 시작하기"}
          </Button>
        </div>

        <div className="mt-auto pt-8 pb-4 text-center">
          <nav className="inline-flex items-center gap-6 text-sm text-gray-400 font-bold">
            <button 
              className={`transition-colors ${isLoading ? 'cursor-not-allowed opacity-50' : 'hover:text-[#50483d]'}`} 
              onClick={() => !isLoading && navigate("/signup/1")}
              disabled={isLoading}
            >
              회원가입
            </button>
            <span className="w-px h-3 bg-gray-200"></span>
            <button 
              className={`transition-colors ${isLoading ? 'cursor-not-allowed opacity-50' : 'hover:text-[#50483d]'}`} 
              onClick={() => !isLoading && navigate("/find-pw")}
              disabled={isLoading}
            >
              비밀번호 찾기
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;