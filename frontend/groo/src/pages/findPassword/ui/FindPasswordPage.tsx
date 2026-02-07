import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Modal from "../../../shared/ui/Modal/Modal";
import Input from "../../../shared/ui/Input/Input";
import Button from "../../../shared/ui/Button/Button";
import { memberApi } from "../../../shared/api/member";
import { ChevronLeft } from "lucide-react";

const CODE_EXPIRE_SECONDS = 180;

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
  const [shouldNavigateLoginOnModalClose, setShouldNavigateLoginOnModalClose] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const showAlert = (message: string) => {
    setModalMessage(message);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    if (shouldNavigateLoginOnModalClose) {
      setShouldNavigateLoginOnModalClose(false);
      navigate("/login");
    }
  };

  const isValidEmail = (value: string) =>
    /\S+@\S+\.\S+/.test(value.trim());

  const formatRemainingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  useEffect(() => {
    if (step !== 2 || remainingSeconds <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, remainingSeconds]);

  const handleBack = () => {
    if (step === 1) {
      if (window.history.length > 1) {
        navigate(-1);
      } else {
        navigate("/login", { replace: true });
      }
      return;
    }
    setStep((prev) => (prev === 3 ? 2 : 1));
  };

  const handleSendCode = async () => {
    const normalizedEmail = email.trim();
    if (!isValidEmail(normalizedEmail)) {
      showAlert("올바른 이메일을 입력해주세요.");
      return;
    }
    if (isLoading) return;
    setIsLoading(true);
    try {
      const res = await memberApi.requestPasswordReset(normalizedEmail);
      if (res.code === "SUCCESS") {
        showAlert("인증코드가 이메일로 발송되었습니다.");
        setStep(2);
        setCode("");
        setRemainingSeconds(CODE_EXPIRE_SECONDS);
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
    const normalizedEmail = email.trim();
    if (code.trim().length !== 6) {
      showAlert("인증코드 6자리를 입력해주세요.");
      return;
    }
    if (remainingSeconds <= 0) {
      showAlert("인증 시간이 만료되었습니다. 코드를 재발송해주세요.");
      return;
    }
    if (isLoading) return;
    setIsLoading(true);
    try {
      const res = await memberApi.verifyPasswordResetCode(normalizedEmail, code.trim());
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
    const normalizedEmail = email.trim();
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
      const res = await memberApi.resetPassword(normalizedEmail, newPassword);
      if (res.code === "SUCCESS") {
        setShouldNavigateLoginOnModalClose(true);
        showAlert("비밀번호가 재설정되었습니다. 로그인해주세요.");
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
    <div className="min-h-[100dvh] bg-[#F9F5F0] font-nanum max-w-[450px] mx-auto flex flex-col">
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={handleModalClose}
      />

      <header
        className="p-5 border-b border-[#EADFC8]/40 h-[60px] flex items-center bg-white/70 backdrop-blur-md sticky top-0 z-10 relative"
        style={{ paddingTop: "calc(20px + var(--safe-area-top))", height: "calc(60px + var(--safe-area-top))" }}
      >
        <button
          type="button"
          onClick={handleBack}
          className="w-9 h-9 rounded-full bg-white border border-[#EADFC8] text-[#8B7E74] flex items-center justify-center active:scale-90 transition-transform z-10"
          aria-label="뒤로가기"
        >
          <ChevronLeft size={20} strokeWidth={2.5} />
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-bold text-[#50483d] pointer-events-none">
          비밀번호 찾기
        </h1>
        <div className="w-9 h-9" aria-hidden />
      </header>

      <main
        className="flex-1 px-6 py-10 flex flex-col gap-6"
        style={{ paddingBottom: "calc(24px + var(--safe-area-bottom))" }}
      >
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
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  void handleSendCode();
                }
              }}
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
            <div className="space-y-1">
              <div className="text-sm text-gray-500 font-medium">
                이메일로 받은 인증코드를 입력해주세요.
              </div>
              <div className={`text-xs font-bold ${remainingSeconds > 0 ? "text-[#95B48A]" : "text-[#C85C43]"}`}>
                남은 시간 {remainingSeconds > 0 ? formatRemainingTime(remainingSeconds) : "00:00"}
              </div>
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
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  void handleVerifyCode();
                }
              }}
            />
            <Button
              variant="primary"
              size="full"
              onClick={handleVerifyCode}
              isLoading={isLoading}
              disabled={remainingSeconds <= 0}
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
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  void handleResetPassword();
                }
              }}
            />
            <Input
              label="새 비밀번호 확인"
              type="password"
              placeholder="비밀번호 확인"
              value={newPasswordConfirm}
              onChange={(e) => setNewPasswordConfirm(e.target.value)}
              disabled={isLoading}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  void handleResetPassword();
                }
              }}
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

