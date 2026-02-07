// 회원가입1_이메일 입력 페이지

import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { memberApi } from "../../../shared/api/member";
import { authApi } from "../../../shared/api/auth";
import Modal from "../../../shared/ui/Modal/Modal";
import SignupLayout from "../../../shared/ui/Layout/SignupLayout";
import Input from "../../../shared/ui/Input/Input";
import Select from "../../../shared/ui/Input/Select";

const SignupPage_1 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [emailId, setEmailId] = useState("");
  const [domain, setDomain] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  const TEST_MODE = import.meta.env.VITE_TEST_MODE === "true";
  const fullEmail = `${emailId}@${domain}`;

  useEffect(() => {
    const savedEmail = location.state?.email;
    if (typeof savedEmail !== "string" || !savedEmail.includes("@")) return;

    const [savedEmailId, savedDomain] = savedEmail.split("@");
    if (savedEmailId) setEmailId(savedEmailId);
    if (savedDomain) setDomain(savedDomain);
  }, [location.state]);

  const handleSendAuthCode = async () => {
    if (isLoading) return;
    if (!emailId || !domain) {
      showAlert("이메일 주소를 모두 입력해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      if (TEST_MODE) {
        setTimeout(() => {
          navigate("/signup/2", {
            state: {
              ...location.state,
              email: fullEmail,
            },
          });
          setIsLoading(false);
        }, 800);
        return;
      }

      const checkRes = await memberApi.checkEmail(fullEmail);
      if (checkRes?.data?.isDuplicated) {
        showAlert("이미 가입된 이메일입니다.");
        setIsLoading(false);
        return;
      }

      const sendRes = await authApi.sendEmailCode(fullEmail);
      if (sendRes?.code === "SUCCESS") {
        navigate("/signup/2", {
          state: {
            ...location.state,
            email: fullEmail,
          },
        });
      } else {
        showAlert(sendRes?.message || "인증 코드 전송에 실패했습니다.");
      }
    } catch (error: any) {
      const isDev = import.meta.env.DEV;
      if (isDev && (!error?.response || error.response.status >= 500)) {
        navigate("/signup/2", {
          state: {
            ...location.state,
            email: fullEmail,
          },
        });
        setIsLoading(false);
        return;
      }
      showAlert(error.response?.data?.message || "오류가 발생했습니다.");
      setIsLoading(false);
    }
  };

  const emailOptions = [
    { value: "naver.com", label: "naver.com" },
    { value: "gmail.com", label: "gmail.com" },
    { value: "daum.net", label: "daum.net" },
    { value: "hanmail.net", label: "hanmail.net" },
    { value: "kakao.com", label: "kakao.com" },
  ];

  return (
    <SignupLayout
      step={1}
      title={<>본인 확인을 위해<br /><span className="text-[#A3C68C]">이메일</span>을 입력해주세요.</>}
      onBack={() => navigate("/login")}
      onNext={handleSendAuthCode}
      nextButtonText="인증코드 받기"
      isNextDisabled={!emailId || !domain}
      isLoading={isLoading}
    >
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <Input
          placeholder="이메일 입력"
          value={emailId}
          onChange={(e) => setEmailId(e.target.value)}
          className="text-lg font-bold"
        />

        <div className="flex items-center gap-4 px-1">
          <span className="text-[#8B7E74] font-black text-xl">@</span>
          <Select
            options={emailOptions}
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            containerClassName="flex-1"
          />
        </div>
      </div>
    </SignupLayout>
  );
};

export default SignupPage_1;
