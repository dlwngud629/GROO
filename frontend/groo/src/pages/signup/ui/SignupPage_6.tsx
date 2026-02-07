// 회원가입6_비밀번호 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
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
      title={isKakao ? <><span className="text-green-500">가입</span>을 완료하세요.</> : <><span className="text-green-500">비밀번호</span>를 입력하세요.</>}
      onBack={() => navigate("/signup/5", { state: location.state })}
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
        <div className="flex flex-col items-center justify-center h-full py-10">
          <div className="w-20 h-20 bg-[#FEE500] rounded-3xl flex items-center justify-center mb-6 shadow-md">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="#3C1E1E">
              <path d="M12 3C6.477 3 2 6.477 2 10.75c0 2.79 1.857 5.232 4.625 6.637l-.815 3.01c-.066.247.22.446.416.297l3.556-2.68c.71.124 1.45.186 2.218.186 5.523 0 10-3.477 10-7.75S17.523 3 12 3z" />
            </svg>
          </div>
          <p className="text-[#3C1E1E] text-center font-bold leading-relaxed">
            카카오 계정으로 간편하게<br />
            회원가입을 완료할 수 있습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            rightElement={
              <button onClick={() => setShowPassword(!showPassword)} className="text-gray-400">
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            }
          />
          <Input
            type={showPasswordConfirm ? "text" : "password"}
            placeholder="비밀번호 확인"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            error={passwordConfirm && !isPasswordMatch ? "비밀번호가 일치하지 않습니다." : ""}
            rightElement={
              <button onClick={() => setShowPasswordConfirm(!showPasswordConfirm)} className="text-gray-400">
                {showPasswordConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            }
          />
          {isPasswordMatch && <p className="text-green-500 text-xs ml-1 font-bold">비밀번호가 일치합니다.</p>}
        </div>
      )}
    </SignupLayout>
  );
};

export default SignupPage_6;
