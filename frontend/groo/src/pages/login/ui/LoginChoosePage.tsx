import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import kakaoIcon from "../assets/kakao.png";
import emailIcon from "../assets/email.png";
import { authApi } from "../../../shared/api/auth";
import { useAuthStore } from "../../../entities/user/model/store";
import { policyApi } from "../../../shared/api/policy";
import { usePolicyStore } from "../../../entities/policy/model/store";
import Modal from "../../../shared/ui/Modal/Modal";

const LoginChoosePage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isSdkReady, setIsSdkReady] = useState(false);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const setPolicies = usePolicyStore((state) => state.setPolicies);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    // 카카오 SDK 로드 확인 및 초기화
    const initKakao = () => {
      if (window.Kakao) {
        if (!window.Kakao.isInitialized()) {
          const kakaoKey =
            import.meta.env.VITE_KAKAO_JS_KEY ||
            "1bf83ce2814cee9290fe14cb54574371";
          window.Kakao.init(kakaoKey);
          console.log("Kakao SDK initialized:", window.Kakao.isInitialized());
        }
        setIsSdkReady(true);
      } else {
        // SDK가 아직 로드되지 않았으면 잠시 후 재시도
        console.log("Waiting for Kakao SDK...");
        setTimeout(initKakao, 100);
      }
    };

    initKakao();
  }, []);

  /**
   * 카카오 로그인 버튼 핸들러
   */
  const handleKakaoLogin = async () => {
    console.log("Kakao login button clicked");

    // SDK 준비 확인
    if (!isSdkReady || !window.Kakao) {
      showAlert("카카오 SDK를 불러오는 중입니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    if (isLoading) return;
    setIsLoading(true);

    try {
      console.log("Starting Kakao Auth.login...");
      // 1. 카카오 로그인 (팝업 방식, 웹 환경)
      window.Kakao.Auth.login({
        throughTalk: false, // 카카오톡 앱 사용 안 함, 웹 로그인 사용
        success: (authObj: any) => {
          console.log("Kakao login success:", authObj);
          // 2. 카카오 토큰으로 백엔드 로그인 시도
          authApi
            .loginWithKakao(authObj.access_token)
            .then((response) => {
              if (response.code === "SUCCESS") {
                // [로그인 성공] 기존 회원
                console.log("Login success:", response.data);
                setAccessToken(response.data.accessToken);

                // 정책 데이터 미리 로드 (백그라운드)
                policyApi
                  .getPolicies({ page: 0, size: 1000, sort: "latest" })
                  .then((policyResponse) => {
                    if (policyResponse.code === "SUCCESS") {
                      setPolicies(policyResponse.data.content);
                    }
                  })
                  .catch((error) => {
                    console.error("Failed to prefetch policies:", error);
                  });

                navigate("/main/parent");
              }
              setIsLoading(false);
            })
            .catch((error) => {
              // 409 Conflict: 회원가입 필요
              if (error.response?.status === 409) {
                const { email, providerId } = error.response.data.data;
                console.log("Need signup:", { email, providerId });
                // [회원가입 이동] Page 3(닉네임 입력)으로 바로 이동
                navigate("/signup/3", {
                  state: {
                    email,
                    providerId,
                    isKakao: true,
                    kakaoAccessToken: authObj.access_token,
                  },
                });
              } else {
                showAlert(
                  error.response?.data?.message ||
                    "로그인 처리 중 오류가 발생했습니다.",
                );
              }
              setIsLoading(false);
            });
        },
        fail: (err: any) => {
          console.error("Kakao login failed:", err);
          showAlert("카카오 로그인에 실패했습니다.");
          setIsLoading(false);
        },
      });
    } catch (error) {
      console.error("Kakao login error:", error);
      showAlert("카카오 로그인 중 오류가 발생했습니다.");
      setIsLoading(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />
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
              disabled={isLoading || !isSdkReady}
              className="w-full max-w-[225px] h-[44px] rounded-[8px] bg-groo-brown-1 text-white text-[14px] flex items-center justify-center disabled:opacity-50"
            >
              <div className="flex items-center w-[180px]">
                <img src={kakaoIcon} alt="K" className="w-[18px] mr-5" />
                <span className="flex-1 text-left">
                  {isLoading
                    ? "인증 중..."
                    : !isSdkReady
                      ? "로딩 중..."
                      : "카카오톡으로 시작하기"}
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
    </>
  );
};

export default LoginChoosePage;
