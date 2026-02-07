// 회원가입6_비밀번호 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
import { markChildOnboardingPending } from "../../../shared/lib/onboarding";
import Modal from "../../../shared/ui/Modal/Modal";
import SignupLayout from "../../../shared/ui/Layout/SignupLayout";
import Input from "../../../shared/ui/Input/Input";

const SignupPage_6 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (!location.state) {
      showAlert("회원가입 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
      return;
    }
    if (typeof location.state.password === "string") {
      setPassword(location.state.password);
    }
    if (typeof location.state.passwordConfirm === "string") {
      setPasswordConfirm(location.state.passwordConfirm);
    }
  }, [location, navigate]);

  const isPasswordMatch = password && passwordConfirm && password === passwordConfirm;
  const isKakao = location.state?.isKakao;

  const handleSignup = async () => {
    if (isLoading) return;
    if (!isKakao && !isPasswordMatch) {
      showAlert("비밀번호가 일치하지 않습니다.");
      return;
    }

    setIsLoading(true);
    try {
      const { email, nickname, birthDate, gender, region, profileImage, providerId } = location.state;
      const commonData = {
        email, nickname, birthDate, gender, region,
        city: region,
        profileImageUrl: profileImage || null,
      };

      const res = isKakao
        ? await memberApi.signupWithKakao({ ...commonData, providerId })
        : await memberApi.signup({ ...commonData, password });

      if (res?.code === "SUCCESS") {
        if (res.data.accessToken) {
          markChildOnboardingPending();
          setAccessToken(res.data.accessToken);
        }
        navigate("/signup/finish", { state: { isKakao } });
      } else {
        showAlert(res?.message || "회원가입에 실패했습니다.");
      }
    } catch (error: any) {
      showAlert(error.response?.data?.message || "회원가입 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SignupLayout
      step={6}
      title={isKakao ? <><span className="text-[#A3C68C]">가입</span>을 완료할까요?</> : <><span className="text-[#A3C68C]">비밀번호</span>를<br />설정해주세요.</>}
      onBack={() =>
        navigate("/signup/5", {
          state: {
            ...location.state,
            password,
            passwordConfirm,
          },
        })
      }
      onNext={handleSignup}
      nextButtonText="회원가입 하기"
      isNextDisabled={!isKakao && !isPasswordMatch}
      isLoading={isLoading}
    >
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      {isKakao ? (
        <div className="flex flex-col items-center justify-center h-full py-10 animate-in zoom-in-95 duration-500">
          <div className="w-24 h-24 bg-[#FEE500] rounded-[32px] flex items-center justify-center mb-8 shadow-lg shadow-[#FEE500]/20">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="#3C1E1E">
              <path d="M12 3C6.477 3 2 6.477 2 10.75c0 2.79 1.857 5.232 4.625 6.637l-.815 3.01c-.066.247.22.446.416.297l3.556-2.68c.71.124 1.45.186 2.218.186 5.523 0 10-3.477 10-7.75S17.523 3 12 3z" />
            </svg>
          </div>
          <div className="bg-white rounded-[24px] p-6 shadow-sm border border-white text-center">
            <p className="text-[#3C1E1E] font-black leading-relaxed">
              카카오 계정으로 간편하게<br />
              회원가입을 완료할 수 있습니다.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="비밀번호 입력 (8자 이상)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            rightElement={
              <button onClick={() => setShowPassword(!showPassword)} className="text-[#EADFC8] px-2">
                {showPassword ? <EyeOff size={20} strokeWidth={2.5} /> : <Eye size={20} strokeWidth={2.5} />}
              </button>
            }
          />
          <Input
            type={showPasswordConfirm ? "text" : "password"}
            placeholder="비밀번호 한 번 더 입력"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            error={passwordConfirm && !isPasswordMatch ? "비밀번호가 일치하지 않습니다." : ""}
            rightElement={
              <button onClick={() => setShowPasswordConfirm(!showPasswordConfirm)} className="text-[#EADFC8] px-2">
                {showPasswordConfirm ? <EyeOff size={20} strokeWidth={2.5} /> : <Eye size={20} strokeWidth={2.5} />}
              </button>
            }
          />
          {isPasswordMatch && (
            <p className="text-[#A3C68C] text-[11px] ml-2 mt-1 font-black flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#A3C68C]" />
              비밀번호가 일치합니다.
            </p>
          )}
        </div>
      )}
    </SignupLayout>
  );
};

export default SignupPage_6;
