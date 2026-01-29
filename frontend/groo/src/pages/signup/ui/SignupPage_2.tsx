// 회원가입2_인증코드 입력 페이지

import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { authApi } from "../../../shared/api/auth";

const SignupPage_2 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [authCode, setAuthCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    // SignupPage_1에서 전달한 이메일 정보를 가져옴
    if (location.state && location.state.email) {
      setEmail(location.state.email);
    } else {
      // 이메일 정보가 없으면 다시 1단계로 이동
      alert("이메일 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
    }
  }, [location, navigate]);

  /** 인증코드 확인 버튼 핸들러 */
  const handleVerifyCode = async () => {
    if (authCode.length !== 6) {
      alert("인증코드 6자리를 입력해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      // --- [TEST MODE] 백엔드 연결 없이 테스트하기 위해 API 호출 주석 처리 ---
      console.log("[TEST] API 호출 생략: 인증 코드 검증 성공 처리");
      setStatusMessage(null);

      const TEST_MODE = import.meta.env.VITE_TEST_MODE === "true";
      if (TEST_MODE) {
        // 테스트 모드: 1초 뒤 성공 처리
        setTimeout(() => {
          setVerified(true);
          setStatusMessage("인증코드가 일치합니다");
          alert("인증이 완료되었습니다. (테스트)");
          navigate("/signup/3", { state: { email } });
          setIsLoading(false);
        }, 1000);
        return;
      }
      /*
      const res = await authApi.verifyEmailCode(email, authCode);

      if (res.code === "SUCCESS") {
        setVerified(true);
        setStatusMessage("인증코드가 일치합니다");
        alert("인증이 완료되었습니다.");
        // 다음 단계(SignupPage_3)로 이동하며 이메일 정보 전달
        navigate("/signup/3", { state: { email } });
      } else {
        const msg = res.message || "인증번호가 일치하지 않거나 만료되었습니다.";
        setVerified(false);
        setStatusMessage(msg);
        alert(msg);
      }
      */
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message ||
        "인증번호가 일치하지 않거나 만료되었습니다.";
      setVerified(false);
      setStatusMessage(errorMsg);
      alert(errorMsg);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto font-nanum overflow-y-hidden">
      {/* 헤더: 뒤로가기 및 단계 표시 */}
      <header className="flex justify-between items-center mb-10">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 flex items-center justify-center bg-groo-green-1/20 rounded-full text-groo-green-1"
        >
          <ChevronLeft size={24} />
        </button>
        <span className="text-gray-400 font-medium text-[18px]">2 / 6</span>
      </header>

      {/* 타이틀 섹션 */}
      <div className="mb-12">
        <h2 className="text-[26px] font-bold leading-tight text-gray-800">
          <span className="text-groo-green-1">인증코드</span>를 입력하세요.
        </h2>
        <p className="text-gray-500 mt-2 text-[14px]">
          {email} 주소로 보내드린 6자리 숫자를 입력해주세요.
        </p>
      </div>

      {/* 입력 섹션 */}
      <div className="flex-1">
        <div className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="인증코드 입력"
            maxLength={6}
            value={authCode}
            onChange={(e) => {
              setAuthCode(e.target.value.replace(/[^0-9]/g, ""));
              setVerified(false);
              setStatusMessage(null);
            }}
            className="w-full h-14 px-4 border border-gray-300 rounded-xl focus:border-groo-green-1 outline-none transition-all text-left text-lg tracking-normal font-medium"
          />

          <div className="flex justify-end">
            {verified && authCode.length === 6 ? (
              <span className="text-groo-green-1 text-sm">
                인증코드가 일치합니다
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* 하단 버튼 */}
      <button
        onClick={handleVerifyCode}
        disabled={isLoading || authCode.length !== 6}
        className={`w-full h-16 rounded-full font-bold text-[18px] transition-all border shrink-0 ${
          isLoading || authCode.length !== 6
            ? "bg-gray-50 text-gray-300 border-gray-200"
            : "border-groo-green-1 text-groo-green-1 active:bg-groo-green-1 active:text-white"
        }`}
      >
        {isLoading ? "확인 중..." : "인증코드 확인"}
      </button>
    </div>
  );
};

export default SignupPage_2;
