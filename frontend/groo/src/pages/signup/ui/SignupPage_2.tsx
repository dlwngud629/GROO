// 회원가입2_인증코드 입력 페이지

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { authApi } from "../../../shared/api/auth";
import Modal from "../../../shared/ui/Modal/Modal";
import SignupLayout from "../../../shared/ui/Layout/SignupLayout";
import Input from "../../../shared/ui/Input/Input";

const SignupPage_2 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [authCode, setAuthCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  const [timeLeft, setTimeLeft] = useState(180);
  const [isTimeOver, setIsTimeOver] = useState(false);

  useEffect(() => {
    if (location.state && location.state.email) {
      setEmail(location.state.email);
      if (typeof location.state.authCode === "string") {
        setAuthCode(location.state.authCode);
      }
      if (typeof location.state.timeLeft === "number") {
        const nextTime = Math.max(0, location.state.timeLeft);
        setTimeLeft(nextTime);
        setIsTimeOver(nextTime <= 0);
      }
    } else {
      showAlert("이메일 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
    }
  }, [location, navigate]);

  useEffect(() => {
    if (timeLeft <= 0) {
      setIsTimeOver(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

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
        setStatusMessage("인증코드가 일치합니다");
        navigate("/signup/3", {
          state: {
            ...location.state,
            email,
            authCode,
          },
        });
      } else {
        showAlert(res?.message || "인증번호가 일치하지 않거나 만료되었습니다.");
      }
    } catch (error: any) {
      showAlert(error.response?.data?.message || "인증번호가 일치하지 않습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const res = await authApi.sendEmailCode(email);
      if (res?.code === "SUCCESS") {
        showAlert("인증코드가 재발송되었습니다.");
        setTimeLeft(180);
        setIsTimeOver(false);
        setAuthCode("");
      }
    } catch (error: any) {
      showAlert("코드 재발송에 실패했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SignupLayout
      step={2}
      title={<><span className="text-[#A3C68C]">인증코드</span>를 입력하세요.</>}
      description={`${email} 주소로 보낸 코드를 입력해주세요.`}
      onBack={() =>
        navigate("/signup/1", {
          state: {
            ...location.state,
            email,
            authCode,
            timeLeft,
          },
        })
      }
      onNext={handleVerifyCode}
      nextButtonText="인증코드 확인"
      isNextDisabled={authCode.length !== 6 || isTimeOver}
      isLoading={isLoading}
    >
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <Input
          placeholder="인증코드 6자리"
          maxLength={6}
          value={authCode}
          onChange={(e) => setAuthCode(e.target.value.replace(/[^0-9]/g, ""))}
          error={isTimeOver ? "인증 시간이 만료되었습니다." : ""}
          className="text-2xl font-black tracking-[0.2em] text-center"
          rightElement={
            <span className={`font-black text-sm ${isTimeOver ? "text-red-400" : "text-[#A3C68C]"}`}>
              {isTimeOver ? "만료" : formatTime(timeLeft)}
            </span>
          }
        />

        <div className="flex justify-between items-center px-2">
          <span className="text-xs text-[#8B7E74] font-bold">코드가 오지 않았나요?</span>
          <button
            onClick={handleResendCode}
            disabled={isLoading}
            className="text-xs font-black text-[#A3C68C] hover:text-[#8FA374] active:scale-95 transition-all underline underline-offset-4"
          >
            코드 재발송하기
          </button>
        </div>
      </div>
    </SignupLayout>
  );
};

export default SignupPage_2;
