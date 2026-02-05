import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useState, useEffect } from "react";
import { authApi } from "../../../shared/api/auth";
import { childApi } from "../../../shared/api/child";
import { policyApi } from "../../../shared/api/policy";
import { useAuthStore } from "../../../entities/user/model/store";
import { usePolicyStore } from "../../../entities/policy/model/store";
import kakaoIcon from "../assets/kakao.png";
import Modal from "../../../shared/ui/Modal/Modal";

const LoginPage = () => {
  const navigate = useNavigate();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const setPolicies = usePolicyStore((state) => state.setPolicies);

  // --- [상태 관리] ---
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSdkReady, setIsSdkReady] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(false);

  // 모달 관련 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  // 1. 카카오 SDK 초기화
  useEffect(() => {
    const initKakao = () => {
      if (window.Kakao) {
        if (!window.Kakao.isInitialized()) {
          const kakaoKey = import.meta.env.VITE_KAKAO_JS_KEY;
          window.Kakao.init(kakaoKey);
        }
        setIsSdkReady(true);
      } else {
        setTimeout(initKakao, 100);
      }
    };
    initKakao();
  }, []);

  /** [함수] 일반 이메일 로그인 */
  const handleLogin = async () => {
    if (isLoading) return; // 연타 방지 (최상단 가드)

    if (!email || !password) {
      showAlert("이메일과 비밀번호를 입력해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await authApi.loginWithEmail(email, password);
      if (response.code === "SUCCESS") {
        setAccessToken(response.data.accessToken);
        // 정책 데이터 Prefetch
        policyApi
          .getPolicies({ page: 0, size: 1000, sort: "latest" })
          .then(
            (res) => res.code === "SUCCESS" && setPolicies(res.data.content),
          )
          .catch((err) => console.error("Policy prefetch failed", err));

        navigate("/main/parent");
      }
    } catch (error: any) {
      const errorData = error.response?.data;
      showAlert(errorData?.message || "로그인 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  /** [함수] 카카오 로그인 */
  const handleKakaoLogin = () => {
    if (isLoading || !isSdkReady) return; // 연타 방지 및 SDK 로딩 체크

    setIsLoading(true);

    window.Kakao.Auth.login({
      throughTalk: false,
      success: async (authObj: any) => {
        try {
          const response = await authApi.loginWithKakao(authObj.access_token);
          if (response.code === "SUCCESS") {
            setAccessToken(response.data.accessToken);
            navigate("/main/parent");
          }
        } catch (error: any) {
          if (error.response?.status === 409) {
            const { email, providerId } = error.response.data.data;
            navigate("/signup/3", {
              state: {
                email,
                providerId,
                isKakao: true,
                kakaoAccessToken: authObj.access_token,
              },
            });
          } else {
            showAlert("카카오 로그인 중 오류가 발생했습니다.");
          }
        } finally {
          setIsLoading(false);
        }
      },
      fail: () => {
        setIsLoading(false);
        showAlert("카카오 로그인을 취소했습니다.");
      },
    });
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto font-nanum">
      {/* 모달 메시지 창 */}
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      {/* 상단 여백 */}
      <div className="mt-12 mb-10 text-center">
        <img src="/Logo.png" alt="Groo" className="w-[70px] mx-auto mb-4" />
        <h1 className="text-xl font-bold text-gray-800">
          그루에 오신 것을 환영합니다
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          부모와 아이가 함께 성장하는 공간
        </p>
      </div>

      {/* 입력 필드 (좌우 여백 확보를 위해 내부 컨테이너 px-2 추가) */}
      <div className="space-y-3 mb-6 px-2">
        <input
          type="text"
          placeholder="이메일"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full h-14 px-4 rounded-xl border border-gray-300 focus:border-groo-green-1 outline-none transition-all"
        />
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-14 px-4 rounded-xl border border-gray-300 font-sans focus:border-groo-green-1 outline-none"
          />
          <button
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      </div>

      {/* 로그인 버튼 영역 (px-2 추가하여 여백 확보) */}
      <div className="px-2 space-y-4">
        <button
          onClick={handleLogin}
          disabled={isLoading}
          className="w-full h-14 rounded-full font-bold bg-[#52C41A] text-white active:opacity-90 disabled:bg-gray-200 shadow-sm"
        >
          {isLoading ? "로그인 중..." : "로그인"}
        </button>

        {/* 구분선 */}
        <div className="flex items-center py-4">
          <div className="flex-1 h-[1px] bg-gray-200"></div>
          <span className="px-4 text-gray-400 text-sm">또는</span>
          <div className="flex-1 h-[1px] bg-gray-200"></div>
        </div>

        {/* 카카오 로그인 */}
        <button
          onClick={handleKakaoLogin}
          disabled={isLoading || !isSdkReady}
          className="w-full h-14 rounded-full font-bold bg-[#FEE500] text-[#191919] flex items-center justify-center gap-3 active:opacity-90 shadow-sm"
        >
          <img src={kakaoIcon} alt="K" className="w-5" />
          카카오톡으로 시작하기
        </button>
      </div>

      {/* 하단 링크 */}
      <div className="mt-auto pb-6">
        <nav className="flex items-center justify-center gap-4 text-sm text-gray-400">
          <button onClick={() => navigate("/find-pw")}>비밀번호 찾기</button>
          <span className="w-[1px] h-3 bg-gray-200"></span>
          <button onClick={() => navigate("/signup/1")}>이메일 회원가입</button>
        </nav>
      </div>
    </div>
  );
};

export default LoginPage;
