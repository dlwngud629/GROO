import { useNavigate } from "react-router-dom";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { authApi } from "../../../shared/api/auth";

const LoginPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false); // 비번 노출 여부
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  /**
   * 일반 로그인 실행 핸들러
   */
  const handleLogin = async () => {
    if (!email || !password) {
      alert("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      // 1. 서버 API 호출
      const response = await authApi.loginWithEmail(email, password);

      if (response.code === "SUCCESS") {
        // 2. 로그인 성공 시 리프레시 토큰 저장 및 이동
        localStorage.setItem("refreshToken", response.data.refreshToken);
        navigate("/home");
      }
    } catch (error: any) {
      // API 명세서에 정의된 에러 메시지 노출
      alert(error.response?.data?.message || "로그인 실패");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto">
      <header className="mb-12">
        {/* 뒤로가기 (navigate(-1)) */}
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center bg-groo-green-1/50 rounded-full text-white"
        >
          <ChevronLeft size={24} />
        </button>
      </header>

      <div className="mb-10">
        <h1 className="text-[32px] font-extrabold text-[#50483D] mb-8">Groo</h1>
        <div className="space-y-3">
          {/* 아이디 입력 */}
          <input
            type="text"
            placeholder="아이디"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-gray-300 focus:border-groo-green-1 outline-none"
          />

          {/* 비밀번호 입력 (토글 기능 포함) */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-gray-300 font-sans focus:border-groo-green-1 outline-none"
            />
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-auto flex flex-col items-center gap-6 pb-4">
        {/* 로그인 완료 버튼 */}
        <button
          onClick={handleLogin}
          disabled={isLoading}
          className={`w-full h-14 rounded-full font-bold border transition-all ${isLoading ? "bg-gray-100 text-gray-400 border-gray-200" : "bg-white border-groo-green-1 text-groo-green-1"}`}
        >
          {isLoading ? "로그인 중..." : "로그인"}
        </button>
        {/* 일반 회원가입 페이지 이동 */}
        <button
          onClick={() => navigate("/signup")}
          className="text-[13px] text-gray-500 font-semibold"
        >
          회원가입
        </button>
      </div>
    </div>
  );
};

export default LoginPage;
