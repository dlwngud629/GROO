import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "../../../features/auth/model/useAuth";
import { useAuthStore } from "../../../entities/user/model/store";
import Modal from "../../../shared/ui/Modal/Modal";
import Input from "../../../shared/ui/Input/Input";
import Button from "../../../shared/ui/Button/Button";
import kakaoIcon from "../assets/kakao.png";

const LoginPage = () => {
  const navigate = useNavigate();
  const { isLoading, isSdkReady, handleKakaoLogin, handleEmailLogin } = useAuth();
  const user = useAuthStore((state) => state.user);
  const storedIsNightMode = useAuthStore((state) => state.isNightMode);

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [prefersDark, setPrefersDark] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event: MediaQueryListEvent) => setPrefersDark(event.matches);
    setPrefersDark(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // 로그인 전에는 시스템 테마를 따르고, 로그인 후에는 사용자 설정을 우선한다.
  const isNightMode = user ? storedIsNightMode : prefersDark;

  const onLogin = async () => {
    const normalizedEmail = email.trim();
    if (!normalizedEmail || !password || isLoading) return;
    try {
      await handleEmailLogin(normalizedEmail, password);
    } catch (error: any) {
      const msg = error.response?.data?.message || "아이디 또는 비밀번호를 확인해주세요.";
      showAlert(msg);
    }
  };

  return (
    <div
      className={`flex flex-col min-h-[100dvh] font-nanum relative max-w-[450px] mx-auto ${
        isNightMode ? "bg-[#0F172A] text-[#ECF2FF]" : "bg-[#F9F5F0]"
      }`}
    >
      {/* 화면 전체를 막는 투명 오버레이 (isLoading 시에만 나타남) */}
      {isLoading && <div className="absolute inset-0 z-[100] cursor-wait" />}

      <div className={`flex-1 flex flex-col max-w-[400px] w-full mx-auto px-6 pt-8 pb-6 transition-opacity duration-300 ${isLoading ? 'opacity-60' : 'opacity-100'}`}>
        <Modal
          isOpen={isModalOpen}
          message={modalMessage}
          onClose={() => setIsModalOpen(false)}
        />

        <div className="mt-16 mb-10 text-center">
          <img src="/Logo.png" alt="Groo" className={`w-20 mx-auto mb-5 ${isNightMode ? "brightness-0 invert opacity-90" : ""}`} />
          <h1 className={`text-2xl font-bold ${isNightMode ? "text-[#ECF2FF]" : "text-[#50483d]"}`}>그루 로그인</h1>
          <p className={`text-sm mt-2 font-medium ${isNightMode ? "text-[#AAB7D8]" : "text-gray-400"}`}>
            가입하신 계정으로 로그인을 진행해주세요.
          </p>
        </div>

        <div className="space-y-4">
          <Input
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
            autoComplete="email"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                void onLogin();
              }
            }}
          />
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            autoComplete="current-password"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                void onLogin();
              }
            }}
            rightElement={
              <button 
                onClick={() => setShowPassword(!showPassword)} 
                className={`p-1 ${isNightMode ? "text-[#AAB7D8]" : "text-gray-400"}`}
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
              disabled={isLoading || !email.trim() || !password}
            >
              {isLoading ? "로그인 중..." : "로그인"}
            </Button>
          </div>

          <div className="flex items-center py-2">
            <div className={`flex-1 h-px ${isNightMode ? "bg-white/20" : "bg-gray-100"}`}></div>
            <span className={`px-3 text-xs font-bold ${isNightMode ? "text-[#8EA0CF]" : "text-gray-300"}`}>또는</span>
            <div className={`flex-1 h-px ${isNightMode ? "bg-white/20" : "bg-gray-100"}`}></div>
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

        <div className="mt-auto pt-8 text-center" style={{ paddingBottom: "calc(16px + var(--safe-area-bottom))" }}>
          <nav className={`inline-flex items-center gap-6 text-sm font-bold ${isNightMode ? "text-[#AAB7D8]" : "text-gray-400"}`}>
            <button 
              className={`transition-colors ${isLoading ? "cursor-not-allowed opacity-50" : isNightMode ? "hover:text-white" : "hover:text-[#50483d]"}`} 
              onClick={() => !isLoading && navigate("/signup/1")}
              disabled={isLoading}
            >
              회원가입
            </button>
            <span className={`w-px h-3 ${isNightMode ? "bg-white/25" : "bg-gray-200"}`}></span>
            <button 
              className={`transition-colors ${isLoading ? "cursor-not-allowed opacity-50" : isNightMode ? "hover:text-white" : "hover:text-[#50483d]"}`} 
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
