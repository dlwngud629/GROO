import { useNavigate } from "react-router-dom";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { authApi } from "../../../shared/api/auth";
import { childApi } from "../../../shared/api/child";
import { policyApi } from "../../../shared/api/policy";
import { useAuthStore } from "../../../entities/user/model/store";
import { usePolicyStore } from "../../../shared/store/policyStore";

const LoginPage = () => {
  const navigate = useNavigate();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const setPolicies = usePolicyStore((state) => state.setPolicies);

  // --- [상태 관리] 입력값 및 UI 제어 ---
  const [showPassword, setShowPassword] = useState(false); // 비밀번호 숨김/표시 토글
  const [email, setEmail] = useState(""); // 입력한 이메일
  const [password, setPassword] = useState(""); // 입력한 비밀번호
  const [isLoading, setIsLoading] = useState(false); // API 통신 중 버튼 비활성화용
  const [keepLoggedIn, setKeepLoggedIn] = useState(false); // 로그인 상태 유지 여부

  /**
   * [함수] 로그인 실행 핸들러
   * 명세서: POST /api/v1/auth/login
   */
  const handleLogin = async () => {
    // 1. 프론트엔드 일차 유효성 검사
    if (!email || !password) {
      alert("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    setIsLoading(true); // 로딩 시작 (중복 클릭 방지)

    try {
      // 2. Auth API 호출 (전달인자: email, password)
      const response = await authApi.loginWithEmail(email, password);

      // 3. 응답 코드 SUCCESS 시 처리
      if (response.code === "SUCCESS") {
        // [명세서 반영] 응답으로 받은 토큰 처리
        // accessToken: 메모리 (Zustand Store)
        // refreshToken: HttpOnly Cookie (서버가 자동 설정)
        setAccessToken(response.data.accessToken);

        // 정책 데이터 미리 로드 (백그라운드에서 실행)
        policyApi
          .getPolicies({ page: 0, size: 1000, sort: "latest" })
          .then((policyResponse) => {
            if (policyResponse.code === "SUCCESS") {
              setPolicies(policyResponse.data.content);
            }
          })
          .catch((error) => {
            console.error("Failed to prefetch policies:", error);
            // 정책 로드 실패해도 로그인은 진행
          });

        // 자녀 목록 확인
        try {
          const childResponse = await childApi.getChildren();
          if (childResponse.code === "SUCCESS") {
            // 자녀가 없으면 막내 추가 페이지로 이동
            if (!childResponse.data || childResponse.data.length === 0) {
              alert("로그인에 성공하였습니다. \n아기 정보를 등록해주세요.");
              navigate("/profile/child/new", { state: { from: "login" } });
              return;
            }
          }
        } catch (error) {
          console.error("Failed to check children:", error);
          // 자녀 조회 실패해도 메인으로 이동
        }

        // 아이 목록 확인
        try {
          const childRes = await childApi.getChildren();
          if (childRes.code === "SUCCESS") {
            // 아이가 없으면 아이 등록 안내 (현재는 메인으로 이동하되 추후 아기 등록 페이지로 변경 가능)
            if (!childRes.data || childRes.data.length === 0) {
              // TODO: 아기 등록 페이지가 생기면 해당 페이지로 이동
              alert("등록된 아이가 없습니다. 아이 정보를 등록해주세요.");
            }
          }
        } catch (error) {
          console.error("Failed to fetch children", error);
        }

        navigate("/main/parent"); // 부모 메인 홈 화면으로 이동
      }
    } catch (error: any) {
      /**
       * 4. [명세서 기반 에러 핸들링]
       * 서버에서 정의한 code 값에 따라 사용자에게 다른 안내를 제공합니다.
       */
      const errorData = error.response?.data;

      switch (errorData?.code) {
        case "MEMBER_PASSWORD_MISMATCH":
          alert("비밀번호가 틀렸습니다. 다시 확인해주세요.");
          break;
        case "MEMBER_NOT_FOUND":
          alert("가입되지 않은 이메일입니다.");
          break;
        case "MEMBER_EMAIL_NOT_VERIFIED":
          alert("이메일 인증이 필요합니다.");
          break;
        default:
          // 그 외 예기치 못한 에러 (500 등) 처리
          alert(errorData?.message || "로그인 중 오류가 발생했습니다.");
      }
    } finally {
      setIsLoading(false); // 로딩 종료
    }
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto">
      {/* [헤더] 뒤로가기 버튼 */}
      <header className="mb-12">
        <button
          onClick={() => navigate("/loginChoose")}
          className="w-10 h-10 flex items-center justify-center bg-groo-green-1/50 rounded-full text-white transition-transform active:scale-95"
        >
          <ChevronLeft size={24} />
        </button>
      </header>

      {/* [본문] 로고 이미지 및 입력 필드 */}
      <div className="flex-1">
        {/* 텍스트 대신 로고 이미지 적용 */}
        <div className="mb-6">
          <img
            src={"/Logo_groo.png"}
            alt="Groo Logo"
            className="h-8 w-auto object-contain"
          />
        </div>
        <div className="space-y-3">
          {/* 이메일(아이디) 입력란 */}
          <input
            type="text"
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-gray-300 focus:border-groo-green-1 focus:ring-1 focus:ring-groo-green-1 outline-none transition-all"
          />

          {/* 비밀번호 입력란 (눈 아이콘 포함) */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border border-gray-300 font-sans focus:border-groo-green-1 focus:ring-1 focus:ring-groo-green-1 outline-none transition-all"
            />
            {/* 비밀번호 보기/숨기기 토글 버튼 */}
            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* [추가] 로그인 상태 유지 버튼 섹션 */}
          <div className="flex justify-end px-1">
            <label className="flex items-center gap-2 cursor-pointer group">
              {/* 커스텀 체크박스 원형 */}
              <div
                className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                  keepLoggedIn
                    ? "bg-groo-green-1 border-groo-green-1"
                    : "bg-white border-gray-300"
                }`}
              >
                {/* 체크 표시 아이콘 */}
                <svg
                  width="10"
                  height="8"
                  viewBox="0 0 10 8"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M1 4L4 7L9 1"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <input
                type="checkbox"
                className="hidden"
                checked={keepLoggedIn}
                onChange={() => setKeepLoggedIn(!keepLoggedIn)}
              />
              <span className="text-[13px] text-gray-400 font-medium select-none">
                로그인 상태 유지
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* [하단] 로그인 버튼 및 회원가입 링크 */}
      <div className="mt-auto flex flex-col items-center gap-6 pb-4">
        <button
          onClick={handleLogin}
          disabled={isLoading}
          className={`w-full h-14 rounded-full font-bold border transition-all ${
            isLoading
              ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
              : "bg-white border-groo-green-1 text-groo-green-1 active:bg-groo-green-1 active:text-white"
          }`}
        >
          {isLoading ? "로그인 중..." : "로그인"}
        </button>

        {/* 하단 네비게이션 메뉴 */}
        <nav className="flex items-center gap-4 text-[14px] text-gray-400 font-medium">
          <button
            onClick={() => navigate("/find-id")}
            className="hover:text-gray-600 transition-colors"
          >
            아이디 찾기
          </button>
          <span className="w-[1px] h-3 bg-gray-200"></span>
          <button
            onClick={() => navigate("/find-pw")}
            className="hover:text-gray-600 transition-colors"
          >
            비밀번호 찾기
          </button>
          <span className="w-[1px] h-3 bg-gray-200"></span>
          <button
            onClick={() => navigate("/signup/1")}
            className="hover:text-gray-600 transition-colors"
          >
            회원가입
          </button>
        </nav>
      </div>
    </div>
  );
};

export default LoginPage;
