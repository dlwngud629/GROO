// 회원가입1_이메일 입력 페이지

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { memberApi } from "../../../shared/api/member";
import { authApi } from "../../../shared/api/auth";
import Modal from "../../../shared/ui/Modal/Modal";

const SignupPage_1 = () => {
  const navigate = useNavigate();
  const [emailId, setEmailId] = useState("");
  const [domain, setDomain] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // 모달 관련 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  const TEST_MODE = import.meta.env.VITE_TEST_MODE === "true";

  // 이메일 전체 주소 조합
  const fullEmail = `${emailId}@${domain}`;

  /** 인증코드 받기 버튼 핸들러 */
  const handleSendAuthCode = async () => {
    if (isLoading) return; // 연타 방지
    
    if (!emailId || !domain) {
      showAlert("이메일 주소를 모두 입력해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      if (TEST_MODE) {
        // 테스트 모드
        setTimeout(() => {
          navigate("/signup/2", { state: { email: fullEmail } });
          setIsLoading(false);
        }, 800);
        return;
      }
      // ... (기존 로직 동일)

      // 1. 이메일 중복 확인 (GET /api/v1/members/check-email)
      const checkRes = await memberApi.checkEmail(fullEmail);

      if (checkRes?.data?.isDuplicated) {
        // 중복된 경우: 가입된 이메일 알림
        showAlert("이미 가입된 이메일입니다.");
        setIsLoading(false);
        return;
      }

      // 2. 중복이 아닌 경우 인증 코드 전송 (POST /api/v1/auth/email/send)
      const sendRes = await authApi.sendEmailCode(fullEmail);

      if (sendRes?.code === "SUCCESS") {
        // 성공 시 모달 없이 자연스럽게 다음 페이지로 이동
        navigate("/signup/2", { state: { email: fullEmail } });
      } else {
        const msg = sendRes?.message || "인증 코드 전송에 실패했습니다.";
        showAlert(msg);
      }
    } catch (error: any) {
      // 개발 환경에서 백엔드가 내려가 연결 거부(ECONNREFUSED) 등 네트워크 오류가 발생하면
      // 자동으로 테스트용 폴백으로 다음 페이지로 이동시키고 알림은 생략합니다.
      const isDev = import.meta.env.DEV;
      const errMsg =
        error?.response?.data?.message ||
        error?.message ||
        "오류가 발생했습니다.";

      const isConnectionError =
        error?.code === "ECONNREFUSED" ||
        (typeof errMsg === "string" && errMsg.includes("ECONNREFUSED")) ||
        errMsg === "Network Error" ||
        !error?.response;

      const isServerError =
        !!error?.response &&
        error.response.status >= 500 &&
        error.response.status < 600;

      if (isDev && (isConnectionError || isServerError)) {
        console.warn(
          "Backend unreachable or server error (dev fallback) — navigating to signup/2",
          { error },
        );
        // 개발 환경에서만 자동으로 다음 페이지로 이동 (알림 없이)
        navigate("/signup/2", { state: { email: fullEmail } });
        setIsLoading(false);
        return;
      }

      const errorMsg = error.response?.data?.message || "오류가 발생했습니다.";
      showAlert(errorMsg);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto font-nanum overflow-y-hidden">
      {/* 모달 메시지 창 */}
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      {/* 헤더: 뒤로가기 및 단계 표시 */}
      <header className="flex justify-between items-center mb-10">
        <button
          onClick={() => navigate("/login")}
          className="w-10 h-10 flex items-center justify-center bg-groo-green-1/20 rounded-full text-groo-green-1"
        >
          <ChevronLeft size={24} />
        </button>
        <span className="text-gray-400 font-medium text-[18px]">1 / 6</span>
      </header>

      {/* 타이틀 섹션 */}
      <div className="mb-12">
        <h2 className="text-[26px] font-bold leading-tight text-gray-800">
          본인 확인을 위해
          <br />
          <span className="text-groo-green-1">이메일</span>을 입력해주세요.
        </h2>
      </div>

      {/* 입력 섹션 */}
      <div className="flex-1 space-y-6">
        <div className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="이메일"
            value={emailId}
            onChange={(e) => setEmailId(e.target.value)}
            className="w-full h-14 px-4 border border-gray-300 rounded-xl focus:border-groo-green-1 outline-none transition-all"
          />

          <div className="flex items-center gap-3">
            <span className="text-gray-500 font-medium">@</span>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full h-14 px-4 border border-gray-300 rounded-xl focus:border-groo-green-1 outline-none bg-white appearance-none"
              style={{
                backgroundImage:
                  'url("data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%239CA3AF%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpolyline points=%276 9 12 15 18 9%27%3E%3C/polyline%3E%3C/svg%3E")',
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 1rem center",
                backgroundSize: "1.2em",
              }}
            >
              <option value="" disabled>
                선택하세요
              </option>
              <option value="naver.com">naver.com</option>
              <option value="gmail.com">gmail.com</option>
              <option value="daum.net">daum.net</option>
              <option value="hanmail.net">hanmail.net</option>
              <option value="kakao.com">kakao.com</option>
            </select>
          </div>
        </div>
      </div>

      {/* 하단 버튼 (여백 추가) */}
      <div className="px-2">
        <button
          onClick={handleSendAuthCode}
          disabled={isLoading || !emailId || !domain}
          className={`w-full h-16 rounded-full font-bold text-[18px] transition-all border shrink-0 shadow-sm ${
            isLoading || !emailId || !domain
              ? "bg-gray-50 text-gray-300 border-gray-200"
              : "border-groo-green-1 text-groo-green-1 active:bg-groo-green-1 active:text-white"
          }`}
        >
          {isLoading ? "확인 중..." : "인증코드 받기"}
        </button>
      </div>
    </div>
  );
};

export default SignupPage_1;
