import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, Bell, Shield, UserX, LogOut } from "lucide-react";
import { authApi } from "../../../shared/api/auth";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
import { usePolicyStore } from "../../../entities/policy/model/store";
import { useBoardStore } from "../../../entities/board/model/store";
import Modal from "../../../shared/ui/Modal/Modal";

const SettingsPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logoutStore = useAuthStore((state) => state.logout);
  const clearPolicies = usePolicyStore((state) => state.clearPolicies);
  const clearBoardState = useBoardStore((state) => state.clearBoardState);
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmTitle, setConfirmTitle] = useState("");
  const [confirmMessage, setConfirmMessage] = useState("");
  const [confirmAction, setConfirmAction] = useState<"logout" | "withdraw" | null>(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [withdrawPassword, setWithdrawPassword] = useState("");
  const [withdrawPasswordError, setWithdrawPasswordError] = useState("");

  const showAlert = (message: string) => {
    setModalMessage(message);
    setIsModalOpen(true);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/profile", { replace: true });
  };

  const clearClientState = () => {
    logoutStore();
    clearPolicies();
    clearBoardState();
  };

  const openConfirmModal = (
    title: string,
    message: string,
    action: "logout" | "withdraw",
  ) => {
    setConfirmTitle(title);
    setConfirmMessage(message);
    setConfirmAction(action);
    setIsConfirmModalOpen(true);
  };

  const closeConfirmModal = () => {
    if (isLoading) return;
    setIsConfirmModalOpen(false);
    setConfirmTitle("");
    setConfirmMessage("");
    setConfirmAction(null);
  };

  const closePasswordModal = () => {
    if (isLoading) return;
    setIsPasswordModalOpen(false);
    setWithdrawPassword("");
    setWithdrawPasswordError("");
  };

  const executeLogout = async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
    } catch (e) {
    } finally {
      clearClientState();
      setIsLoading(false);
      navigate("/login", { replace: true });
    }
  };

  const executeWithdraw = async (password?: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const res = await memberApi.withdraw(password);
      if (res.code === "SUCCESS") {
        clearClientState();
        navigate("/login", { replace: true });
        return true;
      }
      showAlert(res.message || "회원 탈퇴에 실패했습니다.");
      return false;
    } catch (error: any) {
      showAlert(error.response?.data?.message || "회원 탈퇴에 실패했습니다.");
      return false;
    } finally { setIsLoading(false); }
  };

  const handleConfirmAction = async () => {
    if (isLoading || !confirmAction) return;

    if (confirmAction === "logout") {
      closeConfirmModal();
      await executeLogout();
      return;
    }

    closeConfirmModal();
    if (user?.socialLoginYn) {
      await executeWithdraw();
      return;
    }
    setWithdrawPassword("");
    setWithdrawPasswordError("");
    setIsPasswordModalOpen(true);
  };

  const handleLogout = async () => {
    if (isLoading) return;
    openConfirmModal("로그아웃", "로그아웃 하시겠습니까?", "logout");
  };

  const handleWithdraw = async () => {
    if (isLoading) return;
    openConfirmModal(
      "회원 탈퇴",
      "정말 탈퇴하시겠습니까?\n탈퇴 후 복구할 수 없습니다.",
      "withdraw",
    );
  };

  const handleWithdrawWithPassword = async () => {
    if (isLoading) return;
    const trimmedPassword = withdrawPassword.trim();
    if (!trimmedPassword) {
      setWithdrawPasswordError("비밀번호를 입력해주세요.");
      return;
    }
    setWithdrawPasswordError("");
    const withdrawSucceeded = await executeWithdraw(trimmedPassword);
    if (withdrawSucceeded) {
      closePasswordModal();
    }
  };

  const itemClass = "flex items-center justify-between py-4 px-2 cursor-pointer hover:bg-gray-50 rounded-xl transition-all active:scale-[0.98]";

  return (
    <div className="min-h-screen bg-[#F9F5F0] font-nanum max-w-[450px] mx-auto flex flex-col relative">
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />
      <Modal
        isOpen={isConfirmModalOpen}
        title={confirmTitle}
        message={confirmMessage}
        onClose={closeConfirmModal}
        showCancel
        cancelText="취소"
        confirmText="확인"
        confirmVariant={confirmAction === "withdraw" ? "danger" : "primary"}
        onConfirm={handleConfirmAction}
        isConfirmLoading={isLoading}
      />
      <Modal
        isOpen={isPasswordModalOpen}
        title="회원 탈퇴"
        message="탈퇴를 위해 비밀번호를 입력해주세요."
        onClose={closePasswordModal}
        showCancel
        cancelText="취소"
        confirmText="탈퇴하기"
        confirmVariant="danger"
        onConfirm={handleWithdrawWithPassword}
        isConfirmLoading={isLoading}
        inputType="password"
        inputValue={withdrawPassword}
        onInputChange={(value) => {
          setWithdrawPassword(value);
          if (withdrawPasswordError) setWithdrawPasswordError("");
        }}
        inputPlaceholder="비밀번호 입력"
        inputError={withdrawPasswordError}
      />

      {/* 헤더 */}
      <header className="p-5 bg-white/50 backdrop-blur-md h-[60px] flex items-center shrink-0 border-b border-[#EADFC8]/30 sticky top-0 z-50 relative">
        <button
          type="button"
          onClick={handleBack}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors active:scale-90 z-10"
          aria-label="뒤로가기"
        >
          <ArrowLeft size={24} className="text-gray-500" strokeWidth={2.5} />
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-black text-[#50483d] tracking-tight pointer-events-none">
          환경설정
        </h1>
        <div className="w-10 h-10" aria-hidden />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* 알림설정 */}
        <section>
          <h2 className="text-[11px] font-black text-[#95B48A] uppercase tracking-[0.2em] mb-3 ml-4 opacity-70">Notifications</h2>
          <div className="bg-white rounded-[32px] p-6 shadow-sm border border-white">
            <div className="flex items-start justify-between">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-400 shrink-0">
                  <Bell size={20} strokeWidth={2.5} />
                </div>
                <div>
                  <h3 className="text-[15px] font-extrabold text-gray-700">푸시 알림</h3>
                  <p className="text-[11px] text-gray-400 font-bold mt-1 leading-relaxed">
                    새로 나온 이벤트, 리포트, 소식 등
                    <br />
                    중요한 정보를 놓치지 않게 알려드려요.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsNotificationEnabled(!isNotificationEnabled)}
                className={`relative w-14 h-7 rounded-full transition-all duration-300 ${
                  isNotificationEnabled ? "bg-[#A3C68C] shadow-inner shadow-black/10" : "bg-gray-200"
                }`}
              >
                <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                  isNotificationEnabled ? "translate-x-7" : "translate-x-0"
                }`} />
              </button>
            </div>
          </div>
        </section>

        {/* 약관 및 정책 */}
        <section>
          <h2 className="text-[11px] font-black text-[#95B48A] uppercase tracking-[0.2em] mb-3 ml-4 opacity-70">Legal & Policy</h2>
          <div className="bg-white rounded-[32px] p-4 shadow-sm border border-white">
            <div className={itemClass} onClick={() => navigate("/policy")}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-400">
                  <Shield size={20} strokeWidth={2.5} />
                </div>
                <span className="text-[15px] font-extrabold text-gray-700">서비스 이용약관</span>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </div>
            <div className={itemClass} onClick={() => navigate("/policy")}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-400">
                  <Shield size={20} strokeWidth={2.5} />
                </div>
                <span className="text-[15px] font-extrabold text-gray-700">개인정보 처리방침</span>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </div>
          </div>
        </section>

        {/* 계정 관리 */}
        <section>
          <h2 className="text-[11px] font-black text-[#95B48A] uppercase tracking-[0.2em] mb-3 ml-4 opacity-70">Account</h2>
          <div className="bg-white rounded-[32px] p-4 shadow-sm border border-white">
            <div className={itemClass} onClick={handleLogout}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-400">
                  <LogOut size={20} strokeWidth={2.5} />
                </div>
                <span className="text-[15px] font-extrabold text-gray-700">{isLoading ? "처리 중..." : "로그아웃"}</span>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </div>
            <div className={itemClass} onClick={handleWithdraw}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-red-50 flex items-center justify-center text-red-300">
                  <UserX size={20} strokeWidth={2.5} />
                </div>
                <span className="text-[15px] font-extrabold text-red-400">회원 탈퇴하기</span>
              </div>
              <ChevronRight size={18} className="text-red-200" />
            </div>
          </div>
        </section>

        <div className="py-10 text-center">
          <p className="text-[10px] font-black text-gray-300 uppercase tracking-[0.3em]">Groo Version 1.0.0</p>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;

