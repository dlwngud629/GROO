import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, Smile, Users, MessageCircle, Camera } from "lucide-react";
import { useAuthStore } from "../../../entities/user/model/store";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";
import Input from "../../../shared/ui/Input/Input";
import Select from "../../../shared/ui/Input/Select";

const REGIONS = [
  "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시", "대전광역시", 
  "울산광역시", "세종특별자치시", "경기도", "강원특별자치도", "충청북도", "충청남도", 
  "전북특별자치도", "전라남도", "경상북도", "경상남도", "제주특별자치도",
];

const MAX_PROFILE_UPLOAD_SIZE = 15 * 1024 * 1024;

const ProfileEditPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const isNightMode = useAuthStore((state) => state.isNightMode);

  const [children, setChildren] = useState<ChildData[]>([]);
  const [showNicknameModal, setShowNicknameModal] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [nickname, setNickname] = useState("");
  const [region, setRegion] = useState("");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => { setModalMessage(msg); setIsModalOpen(true); };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          setNickname(memberRes.data.nickname);
          setRegion(memberRes.data.region || "");
          setProfileImageUrl(memberRes.data.profileImageUrl);
          setUser(memberRes.data);
        }
        const childRes = await childApi.getChildren();
        if (childRes.code === "SUCCESS") setChildren(childRes.data);
      } catch (error) {
        console.error("Failed to fetch profile data:", error);
      }
    };
    void fetchData();
  }, [setUser]);

  const handleNicknameUpdate = async () => {
    if (!nickname.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const response = await memberApi.updateMe({ nickname: nickname.trim() });
      if (response.code === "SUCCESS") {
        setShowNicknameModal(false);
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          setUser(memberRes.data);
          setNickname(memberRes.data.nickname);
        }
      }
    } catch (error) { showAlert("닉네임 수정에 실패했습니다."); } finally { setIsLoading(false); }
  };

  const handleAddressUpdate = async () => {
    if (!region.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const normalizedRegion = region.trim();
      const response = await memberApi.updateMe({ region: normalizedRegion, city: normalizedRegion });
      if (response.code === "SUCCESS") {
        setShowAddressModal(false);
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          setUser(memberRes.data);
          setRegion(memberRes.data.region || normalizedRegion);
        }
      }
    } catch (error) { showAlert("주소 수정에 실패했습니다."); } finally { setIsLoading(false); }
  };

  const handleProfileImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isLoading) return;
    if (file.size > MAX_PROFILE_UPLOAD_SIZE) { showAlert("이미지 용량은 15MB 이하만 업로드할 수 있어요."); e.target.value = ""; return; }
    setIsLoading(true);
    try {
      const uploadRes = await memberApi.uploadProfileImage(file);
      if (uploadRes.code === "SUCCESS") {
        const newImageUrl = uploadRes.data.url;
        await memberApi.updateMe({ profileImageUrl: newImageUrl });
        setProfileImageUrl(newImageUrl);
        if (user) setUser({ ...user, profileImageUrl: newImageUrl });
        showAlert("프로필 사진이 변경되었습니다.");
      }
    } catch (error) { showAlert("프로필 사진 업로드에 실패했습니다."); } finally { setIsLoading(false); e.target.value = ""; }
  };

  const sectionItemClass = `flex items-center justify-between py-4 px-4 cursor-pointer rounded-[20px] transition-all active:scale-[0.98] ${
    isNightMode ? "hover:bg-white/10" : "hover:bg-[#FDFCFB]"
  }`;

  return (
    <div className={`min-h-[100dvh] font-nanum max-w-[450px] mx-auto flex flex-col relative transition-colors duration-700 ${isNightMode ? "bg-transparent text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      {/* 닉네임 수정 모달 */}
      {showNicknameModal && (
        <div className="fixed inset-0 flex items-center justify-center z-[200] p-6 animate-in fade-in duration-200 backdrop-blur-sm bg-black/60">
          <div className={`rounded-[32px] p-8 w-full max-w-[340px] shadow-2xl animate-in zoom-in-95 duration-200 ${isNightMode ? "bg-[#1E293B] border border-white/10" : "bg-white"}`}>
            <h3 className={`text-xl font-black mb-6 text-center ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>어떤 이름으로 부를까요?</h3>
            <Input value={nickname} onChange={e => setNickname(e.target.value)} disabled={isLoading} autoFocus className={`text-center transition-all ${isNightMode ? "!bg-white/5 !text-white !border-white/10" : ""}`} />
            <div className="flex gap-2 mt-8">
              <Button variant="ghost" size="full" onClick={() => setShowNicknameModal(false)}>취소</Button>
              <Button variant="primary" size="full" onClick={handleNicknameUpdate} isLoading={isLoading}>바꾸기</Button>
            </div>
          </div>
        </div>
      )}

      {/* 주소 수정 모달 */}
      {showAddressModal && (
        <div className="fixed inset-0 flex items-center justify-center z-[200] p-6 animate-in fade-in duration-200 backdrop-blur-sm bg-black/60">
          <div className={`rounded-[32px] p-8 w-full max-w-[340px] shadow-2xl animate-in zoom-in-95 duration-200 ${isNightMode ? "bg-[#1E293B] border border-white/10" : "bg-white"}`}>
            <h3 className={`text-xl font-black mb-6 text-center ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>어디에 살고 계신가요?</h3>
            <Select
              options={REGIONS.map(r => ({ value: r, label: r }))}
              value={region}
              onChange={e => setRegion(e.target.value)}
              disabled={isLoading}
              isNightMode={isNightMode}
              className={isNightMode ? "" : "bg-[#F9F5F0]/30 border-[#EADFC8]/30 focus:bg-white transition-all"}
            />
            <div className="flex gap-2 mt-8">
              <Button variant="ghost" size="full" onClick={() => setShowAddressModal(false)}>취소</Button>
              <Button variant="primary" size="full" onClick={handleAddressUpdate} isLoading={isLoading}>확인</Button>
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
        <button onClick={() => navigate("/main/parent")} className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-95 ${isNightMode ? "bg-white/10 text-white border border-white/20" : "bg-white/80 text-[#5D564E] border border-white shadow-sm"}`}>
          <ArrowLeft size={22} strokeWidth={3} />
        </button>
        <span className="groo-header-title text-lg">마이 페이지</span>
        <div className="w-10" />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
        {/* 프로필 이미지 섹션 */}
        <div className="flex flex-col items-center mb-12">
          <div className="relative">
            <div className={`w-32 h-32 p-2 pb-8 rounded-sm shadow-2xl rotate-[-3deg] transition-all duration-500 ${isNightMode ? "bg-white/10 backdrop-blur-md border border-white/20" : "bg-white"}`}>
              <div className={`w-full h-full overflow-hidden relative ${isNightMode ? "bg-white/5" : "bg-gray-50"}`}>
                {profileImageUrl ? (
                  <img src={profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className={`w-full h-full flex items-center justify-center opacity-20`}><Smile size={40} /></div>
                )}
              </div>
              <div className={`absolute bottom-1.5 left-0 right-0 text-center text-[10px] font-black opacity-40 tracking-tighter`}>GROO PARENT</div>
            </div>
            <button onClick={() => fileInputRef.current?.click()} className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 transition-all active:scale-90 ${isNightMode ? "bg-white/20 text-white border-white/20 hover:bg-white/30" : "bg-[#A3C68C] text-white border-white"}`}>
              <Camera size={20} strokeWidth={2.5} />
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleProfileImageChange} className="hidden" />
          </div>
          <p className="mt-8 text-base font-black opacity-90">{nickname}님, 반가워요!</p>
        </div>

        {/* 설정 목록 */}
        <div className="space-y-8">
          <section>
            <h2 className={`text-[11px] font-black uppercase tracking-[0.2em] mb-4 ml-4 opacity-40`}>Account Information</h2>
            <div className={`rounded-[32px] p-2 border transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-[#EADFC8]/50 shadow-sm"}`}>
              <div className={sectionItemClass} onClick={() => setShowNicknameModal(true)}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isNightMode ? "bg-white/10 text-white" : "bg-orange-50 text-orange-400"}`}><Smile size={20} strokeWidth={2.5} /></div>
                  <span className="text-[15px] font-extrabold">닉네임</span>
                </div>
                <div className="flex items-center gap-2 opacity-60">
                  <span className="text-sm font-black">{nickname}</span>
                  <ChevronRight size={18} />
                </div>
              </div>

              <div className={sectionItemClass} onClick={() => setShowAddressModal(true)}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isNightMode ? "bg-white/10 text-white" : "bg-blue-50 text-blue-400"}`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  </div>
                  <span className="text-[15px] font-extrabold">활동 지역</span>
                </div>
                <div className="flex items-center gap-2 opacity-60">
                  <span className="text-sm font-black">{region}</span>
                  <ChevronRight size={18} />
                </div>
              </div>

              <div className={sectionItemClass} onClick={() => navigate("/profile/children")}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isNightMode ? "bg-white/10 text-white" : "bg-[#E6F5EB] text-[#A3C68C]"}`}><Users size={20} strokeWidth={2.5} /></div>
                  <span className="text-[15px] font-extrabold">아이 정보</span>
                </div>
                <div className="flex items-center gap-2 opacity-60">
                  <span className="text-sm font-black">{children.length}명</span>
                  <ChevronRight size={18} />
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className={`text-[11px] font-black uppercase tracking-[0.2em] mb-4 ml-4 opacity-40`}>Others</h2>
            <div className={`rounded-[32px] p-2 border transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-[#EADFC8]/50 shadow-sm"}`}>
              <div className={sectionItemClass} onClick={() => navigate("/profile/community")}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isNightMode ? "bg-white/10 text-white" : "bg-purple-50 text-purple-400"}`}><MessageCircle size={20} strokeWidth={2.5} /></div>
                  <span className="text-[15px] font-extrabold">내가 쓴 글</span>
                </div>
                <ChevronRight size={18} className="opacity-30" />
              </div>

              <div className={sectionItemClass} onClick={() => navigate("/profile/settings")}>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isNightMode ? "bg-white/10 text-white" : "bg-gray-50 text-[#8B7E74]"}`}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
                  </div>
                  <span className="text-[15px] font-extrabold">환경설정</span>
                </div>
                <ChevronRight size={18} className="opacity-30" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ProfileEditPage;
