import { useNavigate } from "react-router-dom";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

const LoginPage = () => {
  const navigate = useNavigate();

  // --- 1. 상태 관리 (State) ---
  const [showPassword, setShowPassword] = useState(false); // 비밀번호 보이기/숨기기 상태
  const [email, setEmail] = useState(""); // 아이디(이메일) 입력값
  const [password, setPassword] = useState(""); // 비밀번호 입력값
  const [isLoading, setIsLoading] = useState(false); // 로그인 처리 중 로딩 상태

  // --- 2. 로그인 로직 (Functions) ---
  const handleLogin = async () => {
    // 유효성 검사
    if (!email || !password) {
      alert("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    setIsLoading(true); // 로딩 시작
    try {
      // TODO: 실제 서버 API 연동 지점 (예: authApi.login)
      console.log("로그인 시도:", { email, password });

      alert("로그인 성공!");
      navigate("/home"); // 홈 화면으로 이동
    } catch (error: any) {
      // 에러 처리 (서버 메시지가 있으면 보여주고, 없으면 기본 메시지)
      alert(error.response?.data?.message || "로그인에 실패했습니다.");
    } finally {
      setIsLoading(false); // 로딩 종료
    }
  };

  return (
    /**
     * --- 3. UI 레이아웃 ---
     * max-w-[450px] mx-auto: PC 화면에서 가로로 너무 늘어나지 않게 너비 제한 및 중앙 정렬
     * h-screen: 전체 화면 높이 사용
     */
    <div className="flex flex-col h-screen p-8 bg-white font-nanum max-w-[450px] mx-auto shadow-sm sm:shadow-none">
      {/* [상단 헤더] 뒤로가기 버튼 */}
      <header className="mb-12">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center bg-groo-green-1/50 rounded-full text-white transition-transform active:scale-90"
        >
          <ChevronLeft size={24} />
        </button>
      </header>

      {/* [로고 및 제목] */}
      <div className="mb-10 text-left">
        <h1 className="text-[32px] font-extrabold text-[#50483D] mb-8">Groo</h1>

        {/* [입력 영역] 아이디 & 비밀번호 */}
        <div className="space-y-3">
          {/* 아이디 입력창 */}
          <input
            type="text"
            placeholder="아이디"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-gray-300 text-sm text-[#50483D] focus:outline-none focus:border-groo-green-1 focus:ring-1 focus:ring-groo-green-1 transition-all"
          />

          {/* 비밀번호 입력창 (보안 처리) */}
          <div className="relative">
            <input
              // showPassword가 true면 평문(text), false면 가림막(password) 처리
              type={showPassword ? "text" : "password"}
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              // 🔽 이 줄만 추가됨 (비밀번호 점 표시 정상화)
              className="w-full h-12 px-4 rounded-xl border border-gray-300 text-sm text-[#50483D] font-sans focus:outline-none focus:border-groo-green-1 focus:ring-1 focus:ring-groo-green-1 transition-all"
            />
            {/* 눈 아이콘 토글 버튼 */}
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* [옵션] 로그인 상태 유지 체크박스 */}
        <div className="flex justify-end items-center gap-2 mt-4 text-[13px] text-gray-400">
          <input
            type="checkbox"
            id="keep-login"
            className="w-4 h-4 accent-groo-green-1 cursor-pointer"
          />
          <label
            htmlFor="keep-login"
            className="flex items-center gap-1 cursor-pointer select-none"
          >
            로그인 상태 유지
          </label>
        </div>
      </div>

      {/* [하단 액션 영역] mt-auto로 버튼을 화면 아래쪽으로 밀어냄 */}
      <div className="mt-auto flex flex-col items-center gap-6 pb-4">
        {/* 로그인 실행 버튼 */}
        <button
          className={`w-full h-14 rounded-full font-bold transition-all border ${
            isLoading
              ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" // 로딩 중 스타일
              : "bg-white border-groo-green-1 text-groo-green-1 hover:bg-groo-green-1 hover:text-white active:scale-[0.98]" // 일반 스타일
          }`}
          onClick={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? "로그인 중..." : "로그인"}
        </button>

        {/* [추가 링크] 아이디/비번 찾기 및 회원가입 */}
        <div className="flex items-center gap-3 text-[13px] text-gray-400">
          <button className="hover:text-gray-600 transition-colors">
            아이디 찾기
          </button>
          <span className="w-[1px] h-3 bg-gray-300"></span>
          <button className="hover:text-gray-600 transition-colors">
            비밀번호 찾기
          </button>
          <span className="w-[1px] h-3 bg-gray-300"></span>
          <button
            onClick={() => navigate("/signup")}
            className="font-semibold text-gray-500 hover:text-groo-green-1 transition-colors"
          >
            회원가입
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
