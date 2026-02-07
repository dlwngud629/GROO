import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "../../../shared/ui/Modal/Modal";
import Input from "../../../shared/ui/Input/Input";
import Button from "../../../shared/ui/Button/Button";
import { memberApi } from "../../../shared/api/member";

const FindPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (message: string) => {
    setModalMessage(message);
    setIsModalOpen(true);
  };

  const isValidEmail = (value: string) =>
    /\S+@\S+\.\S+/.test(value.trim());

  const handleSendCode = async () => {
    if (!isValidEmail(email)) {
      showAlert("올바른 이메일을 입력해주세요.");
      return;
    }
    if (isLoading) return;
    setIsLoading(true);
    try {
      const res = await memberApi.requestPasswordReset(email.trim());
      if (res.code === "SUCCESS") {
        showAlert("인증코드가 이메일로 발송되었습니다.");
        setStep(2);
      } else {
        showAlert(res.message || "인증코드 발송에 실패했습니다.");
      }
    } catch (error: any) {
      showAlert(error.response?.data?.message || "인증코드 발송에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (code.trim().length !== 6) {
      showAlert("인증코드 6자리를 입력해주세요.");
      return;
    }
    if (isLoading) return;
    setIsLoading(true);
    try {
      const res = await memberApi.verifyPasswordResetCode(email.trim(), code.trim());
      if (res.code === "SUCCESS") {
        showAlert("인증이 완료되었습니다. 새 비밀번호를 설정해주세요.");
        setStep(3);
      } else {
        showAlert(res.message || "인증에 실패했습니다.");
      }
    } catch (error: any) {
      showAlert(error.response?.data?.message || "인증에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (newPassword.length < 8) {
      showAlert("비밀번호는 8자 이상이어야 합니다.");
      return;
    }
    if (newPassword !== newPasswordConfirm) {
      showAlert("비밀번호가 일치하지 않습니다.");
      return;
    }
    if (isLoading) return;
    setIsLoading(true);
    try {
      const res = await memberApi.resetPassword(email.trim(), newPassword);
      if (res.code === "SUCCESS") {
        showAlert("비밀번호가 재설정되었습니다. 로그인해주세요.");
        setTimeout(() => navigate("/login"), 300);
      } else {
        showAlert(res.message || "비밀번호 재설정에 실패했습니다.");
      }
    } catch (error: any) {
      showAlert(error.response?.data?.message || "비밀번호 재설정에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-nanum max-w-[450px] mx-auto flex flex-col">
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <header className="p-5 border-b border-gray-50 h-[60px] flex items-center">
        <button
          onClick={() => navigate("/login")}
          className="text-gray-400 font-medium hover:text-gray-600"
          disabled={isLoading}
        >
          뒤로
        </button>
        <h1 className="flex-1 text-center text-lg font-bold text-[#50483d] -ml-10">
          비밀번호 찾기
        </h1>
      </header>

      <main className="flex-1 px-6 py-10 flex flex-col gap-6">
        {step === 1 && (
          <>
            <div className="text-sm text-gray-500 font-medium">
              가입한 이메일로 인증코드를 발송합니다.
            </div>
            <Input
              label="이메일"
              placeholder="example@groo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
            />
            <Button
              variant="primary"
              size="full"
              onClick={handleSendCode}
              isLoading={isLoading}
            >
              인증코드 받기
            </Button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="text-sm text-gray-500 font-medium">
              이메일로 받은 인증코드를 입력해주세요.
            </div>
            <Input
              label="인증코드"
              placeholder="6자리 코드"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
              maxLength={6}
              disabled={isLoading}
              rightElement={
                <button
                  onClick={handleSendCode}
                  className="text-xs font-bold text-green-500"
                  disabled={isLoading}
                >
                  재발송
                </button>
              }
            />
            <Button
              variant="primary"
              size="full"
              onClick={handleVerifyCode}
              isLoading={isLoading}
            >
              인증하기
            </Button>
          </>
        )}

        {step === 3 && (
          <>
            <div className="text-sm text-gray-500 font-medium">
              새 비밀번호를 설정해주세요.
            </div>
            <Input
              label="새 비밀번호"
              type="password"
              placeholder="8자 이상"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={isLoading}
            />
            <Input
              label="새 비밀번호 확인"
              type="password"
              placeholder="비밀번호 확인"
              value={newPasswordConfirm}
              onChange={(e) => setNewPasswordConfirm(e.target.value)}
              disabled={isLoading}
            />
            <Button
              variant="primary"
              size="full"
              onClick={handleResetPassword}
              isLoading={isLoading}
            >
              비밀번호 재설정
            </Button>
          </>
        )}
      </main>
    </div>
  );
};

export default FindPasswordPage;
