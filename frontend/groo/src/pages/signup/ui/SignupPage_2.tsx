// 회원가입2_인증코드 입력 페이지

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { authApi } from "../../../shared/api/auth";
import Modal from "../../../shared/ui/Modal/Modal";

const SignupPage_2 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [authCode, setAuthCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  // 모달 관련 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  // 타이머 관련 상태
  const [timeLeft, setTimeLeft] = useState(180); // 3분 (180초)
  const [isTimeOver, setIsTimeOver] = useState(false);

  useEffect(() => {
    if (location.state && location.state.email) {
      setEmail(location.state.email);
    } else {
      showAlert("이메일 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
    }
  }, [location, navigate]);

  // 타이머 로직
  useEffect(() => {
    if (timeLeft <= 0) {
      setIsTimeOver(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  // 시간 포맷 함수 (00:00)
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  /** 인증코드 확인 버튼 핸들러 */
  const handleVerifyCode = async () => {
    if (isLoading) return;

    if (isTimeOver) {
      showAlert("인증 시간이 만료되었습니다. 코드를 재발송해주세요.");
      return;
    }

    if (authCode.length !== 6) {
      showAlert("인증코드 6자리를 입력해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await authApi.verifyEmailCode(email, authCode);

      if (res?.code === "SUCCESS") {
        setVerified(true);
        setStatusMessage("인증코드가 일치합니다");
        navigate("/signup/3", { state: { email } });
      } else {
        showAlert(res?.message || "인증번호가 일치하지 않거나 만료되었습니다.");
      }
    } catch (error: any) {
      showAlert(
        error.response?.data?.message || "인증번호가 일치하지 않습니다.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  /** 인증코드 재발송 핸들러 */
  const handleResendCode = async () => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      const res = await authApi.sendEmailCode(email);
      if (res?.code === "SUCCESS") {
        showAlert("인증코드가 재발송되었습니다.");
        setTimeLeft(180); // 타이머 리셋
        setIsTimeOver(false);
        setAuthCode(""); // 입력창 초기화
      }
    } catch (error: any) {
      showAlert("코드 재발송에 실패했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto font-nanum overflow-y-hidden">
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />
      {/* 헤더 */}
      <header className="flex justify-between items-center mb-10">
        <button
          onClick={() => navigate("/signup/1")}
          className="w-10 h-10 flex items-center justify-center bg-[#52C41A] rounded-full text-white shadow-md"
        >
          <ChevronLeft size={24} strokeWidth={2.5} />
        </button>
        <span className="text-gray-400 font-medium text-[18px]">2 / 6</span>
      </header>

      {/* 타이틀 */}
      <div className="mb-12">
        <h2 className="text-[26px] font-bold leading-tight text-gray-800">
          <span className="text-[#52C41A]">인증코드</span>를 입력하세요.
        </h2>
        <p className="text-gray-500 mt-2 text-[14px]">
          {email} 주소로 보낸 코드를 입력해주세요.
        </p>
      </div>

      {/* 입력 섹션 */}
      <div className="flex-1">
        <div className="flex flex-col gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="인증코드 입력"
              maxLength={6}
              value={authCode}
              onChange={(e) =>
                setAuthCode(e.target.value.replace(/[^0-9]/g, ""))
              }
              className={`w-full h-14 px-4 border rounded-xl outline-none transition-all text-lg font-medium ${
                isTimeOver
                  ? "border-red-300 bg-red-50"
                  : "border-gray-300 focus:border-[#52C41A]"
              }`}
            />
            {/* 타이머 표시 */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 font-medium text-[#52C41A]">
              {isTimeOver ? (
                <span className="text-red-500">만료</span>
              ) : (
                formatTime(timeLeft)
              )}
            </div>
          </div>

          <div className="flex justify-between items-center px-1">
            <span className="text-xs text-gray-400">코드가 오지 않았나요?</span>
            <button
              onClick={handleResendCode}
              disabled={isLoading}
              className="text-xs font-bold text-[#52C41A] hover:underline decoration-2 underline-offset-4"
            >
              코드 재발송
            </button>
          </div>
        </div>
      </div>

      {/* 하단 버튼 */}
      <div className="px-2">
        <button
          onClick={handleVerifyCode}
          disabled={isLoading || authCode.length !== 6 || isTimeOver}
          className={`w-full h-16 rounded-full font-bold text-[18px] transition-all shrink-0 shadow-md ${
            isLoading || authCode.length !== 6 || isTimeOver
              ? "bg-gray-200 text-gray-400"
              : "bg-[#52C41A] text-white hover:bg-[#4AB818]"
          }`}
        >
          {isLoading ? "확인 중..." : "인증코드 확인"}
        </button>
      </div>
    </div>
  );
};

export default SignupPage_2;
