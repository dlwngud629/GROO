import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, Bell, Shield, UserX, LogOut } from "lucide-react";
import { authApi } from "../../../shared/api/auth";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
import { usePolicyStore } from "../../../entities/policy/model/store";
import { useBoardStore } from "../../../entities/board/model/store";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";
import Input from "../../../shared/ui/Input/Input";

const SettingsPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logoutStore = useAuthStore((state) => state.logout);
  const isNightMode = useAuthStore((state) => state.isNightMode);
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

  const showAlert = (message: string) => { setModalMessage(message); setIsModalOpen(true); };
  const handleBack = () => navigate(-1);
  const clearClientState = () => { logoutStore(); clearPolicies(); clearBoardState(); };

  const openConfirmModal = (title: string, message: string, action: "logout" | "withdraw") => {
    setConfirmTitle(title);
    setConfirmMessage(message);
    setConfirmAction(action);
    setIsConfirmModalOpen(true);
  };

  const closeConfirmModal = () => { if (isLoading) return; setIsConfirmModalOpen(false); };
  const closePasswordModal = () => { if (isLoading) return; setIsPasswordModalOpen(false); setWithdrawPassword(""); };

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await authApi.logout();
    } finally {
      clearClientState();
      setIsLoading(false);
      navigate("/login", { replace: true });
    }
  };

  const handleWithdrawWithPassword = async () => {
    if (!withdrawPassword.trim()) { setWithdrawPasswordError("비밀번호를 입력해주세요."); return; }
    setIsLoading(true);
    try {
      const res = await memberApi.withdraw(withdrawPassword.trim());
      if (res.code === "SUCCESS") {
        clearClientState();
        navigate("/login", { replace: true });
      } else showAlert(res.message || "탈퇴에 실패했습니다.");
    } catch (e) { showAlert("비밀번호가 일치하지 않거나 오류가 발생했습니다."); } finally { setIsLoading(false); }
  };

  const handleWithdrawSocial = async () => {
    setIsLoading(true);
    try {
      // 소셜 로그인 사용자는 비밀번호 없이 탈퇴 (서버에서 socialLoginYn 체크함)
      const res = await memberApi.withdraw(""); 
      if (res.code === "SUCCESS") {
        clearClientState();
        navigate("/login", { replace: true });
      } else showAlert(res.message || "탈퇴에 실패했습니다.");
    } catch (e) { 
      showAlert("탈퇴 처리 중 오류가 발생했습니다."); 
    } finally { 
      setIsLoading(false); 
    }
  };

  const itemClass = `flex items-center justify-between py-4 px-4 cursor-pointer rounded-[20px] transition-all active:scale-[0.98] ${
    isNightMode ? "hover:bg-white/10" : "hover:bg-gray-50"
  }`;

  return (
    <div className={`min-h-[100dvh] font-nanum max-w-[450px] mx-auto flex flex-col relative transition-colors duration-700 ${isNightMode ? "bg-transparent text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />
      
      {/* 커스텀 확인 모달 (로그아웃/탈퇴 안내용) */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-[300] p-6 backdrop-blur-sm bg-black/60 animate-in fade-in duration-200" onClick={closeConfirmModal}>
          <div className={`w-full max-w-[340px] rounded-[40px] p-8 shadow-2xl flex flex-col items-center animate-in zoom-in-95 duration-200 ${isNightMode ? "bg-[#1E293B] border border-white/10" : "bg-white"}`} onClick={e => e.stopPropagation()}>
            <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center mb-6 ${confirmAction === 'withdraw' ? 'bg-red-500/10 text-red-400' : isNightMode ? 'bg-white/10 text-white' : 'bg-gray-50 text-gray-400'}`}>
              {confirmAction === 'withdraw' ? <UserX size={32} /> : <LogOut size={32} />}
            </div>
            <h3 className="text-xl font-black mb-2 text-center">{confirmTitle}</h3>
            <p className="text-sm text-center mb-8 opacity-40 leading-relaxed whitespace-pre-wrap">{confirmMessage}</p>
            <div className="flex gap-2 w-full">
              <Button variant="ghost" size="full" onClick={closeConfirmModal}>취소</Button>
              <Button 
                variant="primary" 
                size="full" 
                className={confirmAction === 'withdraw' ? "bg-red-400 !text-white" : ""} 
                onClick={() => {
                  if (confirmAction === 'logout') {
                    handleLogout();
                  } else {
                    closeConfirmModal();
                    if (user?.socialLoginYn) {
                      handleWithdrawSocial();
                    } else {
                      setIsPasswordModalOpen(true);
                    }
                  }
                }} 
                isLoading={isLoading}
              >
                확인
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 비밀번호 입력 모달 (회원탈퇴용) */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-[300] p-6 backdrop-blur-sm bg-black/60 animate-in fade-in duration-200" onClick={closePasswordModal}>
          <div className={`w-full max-w-[340px] rounded-[40px] p-8 shadow-2xl flex flex-col items-center animate-in zoom-in-95 duration-200 ${isNightMode ? "bg-[#1E293B] border border-white/10" : "bg-white"}`} onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-black mb-6 text-center">회원 탈퇴</h3>
            <p className="text-sm text-center mb-8 opacity-40 leading-relaxed">탈퇴를 위해 비밀번호를 입력해주세요.</p>
            <Input type="password" value={withdrawPassword} onChange={e => setWithdrawPassword(e.target.value)} placeholder="비밀번호 입력" className={`text-center ${isNightMode ? "!bg-white/5 !text-white !border-white/10" : ""}`} />
            {withdrawPasswordError && <p className="text-[11px] text-red-400 mt-2 font-bold">{withdrawPasswordError}</p>}
            <div className="flex gap-2 w-full mt-10">
              <Button variant="ghost" size="full" onClick={closePasswordModal}>취소</Button>
              <Button variant="primary" size="full" className="bg-red-400 !text-white" onClick={handleWithdrawWithPassword} isLoading={isLoading}>탈퇴하기</Button>
            </div>
          </div>
        </div>
      )}

      <header 
        className={`backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-6 border-b transition-colors duration-500 ${isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/50 border-[#EADFC8]/30"}`}
        style={{ 
          height: "calc(60px + var(--safe-area-top))",
          paddingTop: "var(--safe-area-top)"
        }}
      >
        <button onClick={handleBack} className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-95 ${isNightMode ? "bg-white/10 text-white border border-white/20" : "bg-white/80 text-[#5D564E] border border-white shadow-sm"}`}>
          <ArrowLeft size={22} strokeWidth={3} />
        </button>
        <span className="groo-header-title text-lg">환경설정</span>
        <div className="w-10" />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
        <section>
          <h2 className={`text-[11px] font-black uppercase tracking-[0.2em] mb-4 ml-4 opacity-40`}>Notifications</h2>
          <div className={`rounded-[32px] p-6 border transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-white shadow-sm"}`}>
            <div className="flex items-start justify-between">
              <div className="flex gap-4">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${isNightMode ? "bg-white/10 text-white" : "bg-orange-50 text-orange-400"}`}><Bell size={20} strokeWidth={2.5} /></div>
                <div>
                  <h3 className="text-[15px] font-extrabold">푸시 알림</h3>
                  <p className="text-[11px] font-bold mt-1.5 opacity-40 leading-relaxed">새로 나온 이벤트, 리포트, 소식 등<br />중요한 정보를 알려드려요.</p>
                </div>
              </div>
              <button onClick={() => setIsNotificationEnabled(!isNotificationEnabled)} className={`relative w-14 h-7 rounded-full transition-all duration-300 ${isNotificationEnabled ? (isNightMode ? "bg-[#A3C68C]" : "bg-[#A3C68C]") : (isNightMode ? "bg-white/10" : "bg-gray-200")}`}>
                <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${isNotificationEnabled ? "translate-x-7" : "translate-x-0"}`} />
              </button>
            </div>
          </div>
        </section>

        <section>
          <h2 className={`text-[11px] font-black uppercase tracking-[0.2em] mb-4 ml-4 opacity-40`}>Account & Privacy</h2>
          <div className={`rounded-[32px] p-2 border transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-white shadow-sm"}`}>
            <div className={itemClass} onClick={() => navigate("/policy")}>
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isNightMode ? "bg-white/10 text-white" : "bg-blue-50 text-blue-400"}`}><Shield size={20} strokeWidth={2.5} /></div>
                <span className="text-[15px] font-extrabold">서비스 이용약관</span>
              </div>
              <ChevronRight size={18} className="opacity-30" />
            </div>
            <div className={itemClass} onClick={() => openConfirmModal("로그아웃", "로그아웃 하시겠습니까?", "logout")}>
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isNightMode ? "bg-white/10 text-white" : "bg-gray-50 text-gray-400"}`}><LogOut size={20} strokeWidth={2.5} /></div>
                <span className="text-[15px] font-extrabold">로그아웃</span>
              </div>
              <ChevronRight size={18} className="opacity-30" />
            </div>
            <div className={itemClass} onClick={() => openConfirmModal("회원 탈퇴", "정말 탈퇴하시겠습니까?\n탈퇴 후 복구할 수 없습니다.", "withdraw")}>
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isNightMode ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-300"}`}><UserX size={20} strokeWidth={2.5} /></div>
                <span className="text-[15px] font-extrabold text-red-400">회원 탈퇴하기</span>
              </div>
              <ChevronRight size={18} className="text-red-400 opacity-30" />
            </div>
          </div>
        </section>

        <div className="py-10 text-center opacity-20"><p className="text-[10px] font-black uppercase tracking-[0.3em]">Groo Version 1.0.0</p></div>
      </div>
    </div>
  );
};

export default SettingsPage;
