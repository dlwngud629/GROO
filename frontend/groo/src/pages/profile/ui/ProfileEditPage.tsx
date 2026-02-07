import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, ChevronRight, Smile, Users, MessageCircle } from "lucide-react";
import { useAuthStore } from "../../../entities/user/model/store";
import { usePolicyStore } from "../../../entities/policy/model/store";
import { useBoardStore } from "../../../entities/board/model/store";
import { memberApi } from "../../../shared/api/member";
import { childApi, type ChildData } from "../../../shared/api/child";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";
import Input from "../../../shared/ui/Input/Input";
import Select from "../../../shared/ui/Input/Select";

const REGIONS = [
  "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시",
  "대전광역시", "울산광역시", "세종특별자치시", "경기도", "강원특별자치도",
  "충청북도", "충청남도", "전북특별자치도", "전라남도", "경상북도",
  "경상남도", "제주특별자치도",
];

const ProfileEditPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const logoutStore = useAuthStore((state) => state.logout);
  const clearPolicies = usePolicyStore((state) => state.clearPolicies);
  const clearBoardState = useBoardStore((state) => state.clearBoardState);
  const [children, setChildren] = useState<ChildData[]>([]);
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [nickname, setNickname] = useState("");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  // 비밀번호 변경 관련
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordStep, setPasswordStep] = useState<1 | 2 | 3>(1);

  // 주소 변경 관련
  const [region, setRegion] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          setNickname(memberRes.data.nickname);
          setProfileImageUrl(memberRes.data.profileImageUrl);
          setEmail(memberRes.data.email || "");
          setRegion(memberRes.data.region || "");
          setUser(memberRes.data);
        }
        const childRes = await childApi.getChildren();
        if (childRes.code === "SUCCESS") {
          setChildren(childRes.data);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      }
    };
    fetchData();
  }, [setUser]);

  const handleNicknameUpdate = async () => {
    if (!nickname.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const response = await memberApi.updateMe({ nickname });
      if (response.code === "SUCCESS") {
        setShowNicknameModal(false);
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") setUser(memberRes.data);
      }
    } catch (error) {
      showAlert("닉네임 수정에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddressUpdate = async () => {
    if (!region.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const response = await memberApi.updateMe({ region, city: region });
      if (response.code === "SUCCESS") {
        setShowAddressModal(false);
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") setUser(memberRes.data);
      }
    } catch (error) {
      showAlert("주소 수정에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (isLoading) return;
    if (!window.confirm("정말 탈퇴하시겠습니까? 모든 데이터가 삭제됩니다.")) return;

    let password: string | undefined;
    if (!user?.socialLoginYn) {
      const input = window.prompt("탈퇴를 위해 비밀번호를 입력해주세요.");
      if (input === null) return;
      password = input.trim();
      if (!password) {
        showAlert("비밀번호를 입력해주세요.");
        return;
      }
    }

    setIsLoading(true);
    try {
      const response = await memberApi.withdraw(password);
      if (response.code === "SUCCESS") {
        logoutStore();
        clearPolicies();
        clearBoardState();
        navigate("/login", { replace: true });
        return;
      }
      showAlert(response.message || "회원 탈퇴에 실패했습니다.");
    } catch (error) {
      showAlert("회원 탈퇴에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isLoading) return;
    setIsLoading(true);
    try {
      const response = await memberApi.uploadProfileImage(file);
      if (response.code === "SUCCESS") {
        const newImageUrl = response.data.url;
        await memberApi.updateMe({ profileImageUrl: newImageUrl });
        setProfileImageUrl(newImageUrl);
        if (user) setUser({ ...user, profileImageUrl: newImageUrl });
        showAlert("프로필 사진이 변경되었습니다.");
      }
    } catch (error) {
      showAlert("프로필 사진 업로드에 실패했습니다.");
    } finally {
      setIsLoading(false);
      e.target.value = ""; // 입력값 초기화
    }
  };

  const sectionItemClass = "flex items-center justify-between py-4 px-4 cursor-pointer hover:bg-[#FDFCFB] rounded-[20px] transition-all active:scale-[0.98]";

  return (
    <div className="min-h-screen bg-[#F9F5F0] font-nanum max-w-[450px] mx-auto flex flex-col relative">
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      {/* 닉네임 수정 모달 */}
      {showNicknameModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[200] p-6 animate-in fade-in duration-200 backdrop-blur-sm">
          <div className="bg-white rounded-[32px] p-8 w-full max-w-[340px] shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-[#50483d] mb-6 text-center">어떤 이름으로 부를까요?</h3>
            <Input 
              value={nickname} 
              onChange={(e) => setNickname(e.target.value)} 
              disabled={isLoading} 
              autoFocus 
              className="text-center text-lg"
            />
            <div className="flex gap-2 mt-8">
              <Button variant="ghost" size="full" onClick={() => setShowNicknameModal(false)} disabled={isLoading}>취소</Button>
              <Button variant="primary" size="full" onClick={handleNicknameUpdate} isLoading={isLoading}>바꾸기</Button>
            </div>
          </div>
        </div>
      )}

      {/* 주소 수정 모달 */}
      {showAddressModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[200] p-6 animate-in fade-in duration-200 backdrop-blur-sm">
          <div className="bg-white rounded-[32px] p-8 w-full max-w-[340px] shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-[#50483d] mb-6 text-center">어디에 살고 계신가요?</h3>
            <Select 
              options={REGIONS.map(r => ({ value: r, label: r }))} 
              value={region} 
              onChange={(e) => setRegion(e.target.value)} 
              disabled={isLoading}
            />
            <div className="flex gap-2 mt-8">
              <Button variant="ghost" size="full" onClick={() => setShowAddressModal(false)} disabled={isLoading}>취소</Button>
              <Button variant="primary" size="full" onClick={handleAddressUpdate} isLoading={isLoading}>확인</Button>
            </div>
          </div>
        </div>
      )}

      {/* 헤더 */}
      <header className="p-5 bg-white/50 backdrop-blur-md h-[60px] flex items-center shrink-0 border-b border-[#EADFC8]/30 sticky top-0 z-50">
        <button 
          onClick={() => navigate(-1)} 
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors active:scale-90"
        >
          <ArrowLeft size={24} className="text-gray-500" strokeWidth={2.5} />
        </button>
        <h1 className="flex-1 text-center text-lg font-black text-[#50483d] -ml-10 tracking-tight">마이 페이지</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* 프로필 사진 섹션 - 폴라로이드 느낌 */}
        <div className="flex flex-col items-center mb-12">
          <div className="relative group">
            <div className="w-32 h-32 bg-white p-2 pb-8 rounded-sm shadow-xl rotate-[-3deg] transition-transform hover:rotate-0 duration-300">
              <div className="w-full h-full bg-gray-100 overflow-hidden relative border border-gray-50">
                {profileImageUrl ? (
                  <img src={profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  </div>
                )}
              </div>
              <div className="absolute bottom-1 left-0 right-0 text-center text-[10px] font-black text-[#8A9A6D] opacity-40 uppercase tracking-tighter">GROO MOMENT</div>
            </div>
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#A3C68C] text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white active:scale-90 transition-transform"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3l2-3h8l2 3h3a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleProfileImageChange} className="hidden" />
          </div>
          <p className="mt-6 text-sm font-black text-[#5D564E] opacity-80">{nickname}님, 반가워요!</p>
        </div>

        {/* 메뉴 섹션들 - 다이어리 속지 느낌 */}
        <div className="space-y-8">
          <section>
            <h2 className="text-[11px] font-black text-[#A3C68C] uppercase tracking-[0.2em] mb-3 ml-4 opacity-70">Information</h2>
            <div className="bg-white rounded-[28px] p-2 shadow-[0_8px_30px_rgba(93,86,78,0.02)] border border-[#EADFC8]/50">
              <div className={sectionItemClass} onClick={() => setShowNicknameModal(true)}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-orange-50 flex items-center justify-center text-orange-400">
                    <Smile size={18} strokeWidth={2.5} />
                  </div>
                  <span className="text-[15px] font-extrabold text-[#5D564E]">닉네임</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <span className="text-sm font-bold text-[#A3C68C]">{nickname}</span>
                  <ChevronRight size={18} />
                </div>
              </div>
              
              <div className={sectionItemClass} onClick={() => setShowAddressModal(true)}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 flex items-center justify-center text-blue-400">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  </div>
                  <span className="text-[15px] font-extrabold text-[#5D564E]">활동 지역</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <span className="text-sm font-bold text-[#A3C68C]">{region}</span>
                  <ChevronRight size={18} />
                </div>
              </div>

              <div className={sectionItemClass} onClick={() => navigate("/profile/children")}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#E6F5EB] flex items-center justify-center text-[#A3C68C]">
                    <Users size={18} strokeWidth={2.5} />
                  </div>
                  <span className="text-[15px] font-extrabold text-[#5D564E]">자녀 정보</span>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <span className="text-sm font-bold text-[#A3C68C]">{children.length}명</span>
                  <ChevronRight size={18} />
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-[11px] font-black text-[#A3C68C] uppercase tracking-[0.2em] mb-3 ml-4 opacity-70">Community</h2>
            <div className="bg-white rounded-[28px] p-2 shadow-[0_8px_30px_rgba(93,86,78,0.02)] border border-[#EADFC8]/50">
              <div className={sectionItemClass} onClick={() => navigate("/profile/community")}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center text-purple-400">
                    <MessageCircle size={18} strokeWidth={2.5} />
                  </div>
                  <span className="text-[15px] font-extrabold text-[#5D564E]">내가 쓴 글</span>
                </div>
                <ChevronRight size={18} className="text-[#EADFC8]" />
              </div>
              
              <div className={sectionItemClass} onClick={() => navigate("/profile/settings")}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center text-[#8B7E74]">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                  </div>
                  <span className="text-[15px] font-extrabold text-[#5D564E]">환경설정</span>
                </div>
                <ChevronRight size={18} className="text-[#EADFC8]" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ProfileEditPage;
