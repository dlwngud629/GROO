import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft, Camera, Plus } from "lucide-react";
import { childApi } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { clearChildOnboardingPending } from "../../../shared/lib/onboarding";
import { useAuthStore } from "../../../entities/user/model/store";
import { NightBackground } from "../../main/ui/components/NightBackground";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";
import Input from "../../../shared/ui/Input/Input";

const MAX_CHILD_PROFILE_UPLOAD_SIZE = 15 * 1024 * 1024;

const ChildEditPage = () => {
  const navigate = useNavigate();
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const { childId } = useParams<{ childId: string }>();
  const location = useLocation();
  const [childName, setChildName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<"M" | "F">("M");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const todayDateString = new Date().toISOString().split("T")[0];
  const isNewChild = childId === "new";
  const isOnboardingFlow = isNewChild && location.state?.from === "onboarding";

  const showAlert = (msg: string) => { setModalMessage(msg); setIsModalOpen(true); };
  const handleBack = () => navigate(-1);

  useEffect(() => {
    const fetchChildInfo = async () => {
      if (!childId || childId === "new") return;
      try {
        const response = await childApi.getChild(Number(childId));
        if (response.code === "SUCCESS") {
          setChildName(response.data.nickname);
          setBirthDate(response.data.birthDate);
          setGender(response.data.gender);
          setProfileImageUrl(response.data.profileImageUrl);
          setProfileImagePreview(response.data.profileImageUrl);
        }
      } catch (error) { console.error("Fetch error", error); }
    };
    fetchChildInfo();
  }, [childId]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isLoading) return;
    if (file.size > MAX_CHILD_PROFILE_UPLOAD_SIZE) { showAlert("이미지 용량은 15MB 이하만 업로드할 수 있어요."); return; }
    setIsLoading(true);
    try {
      const response = await memberApi.uploadProfileImage(file);
      if (response.code === "SUCCESS") {
        setProfileImageUrl(response.data.url);
        setProfileImagePreview(response.data.url);
      }
    } catch (error) { showAlert("프로필 이미지 업로드에 실패했습니다."); } finally { setIsLoading(false); e.target.value = ""; }
  };

  const handleSave = async () => {
    if (!childName.trim() || !birthDate || isLoading) return;
    setIsLoading(true);
    try {
      const payload = { nickname: childName, birthDate, gender, profileImageUrl };
      const response = isNewChild ? await childApi.createChild(payload) : await childApi.updateChild(Number(childId), payload);
      if (response.code === "SUCCESS") {
        if (isNewChild) clearChildOnboardingPending();
        navigate(isOnboardingFlow ? "/main/parent" : "/profile/children", { replace: true });
      }
    } catch (error) { showAlert("정보 저장에 실패했습니다."); } finally { setIsLoading(false); }
  };

  return (
    <div className={`min-h-[100dvh] font-nanum max-w-[450px] mx-auto flex flex-col relative overflow-hidden transition-colors duration-700 ${isNightMode ? "bg-[#0F172A] text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
      <NightBackground />
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      <header className={`h-[60px] backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-6 border-b transition-colors duration-500 relative z-20 ${isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/80 border-[#EADFC8]/30"}`}>
        <button onClick={handleBack} className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-95 ${isNightMode ? "bg-white/10 text-white border border-white/20" : "bg-white/90 text-[#5D564E] border border-[#EADFC8]/50 shadow-sm"}`}>
          <ArrowLeft size={22} strokeWidth={3} />
        </button>
        <span className={`groo-header-title text-lg relative z-10 ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>{isNewChild ? "아이 등록" : "정보 수정"}</span>
        <button onClick={handleSave} disabled={!childName || !birthDate || isLoading} className={`text-sm font-black transition-all relative z-10 ${childName && birthDate ? "text-[#A3C68C]" : "opacity-20"}`}>완료</button>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-10 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24 relative z-10 scrollbar-hide">
        {isOnboardingFlow && (
          <div className={`mb-8 p-5 rounded-2xl border transition-all ${isNightMode ? "bg-white/5 border-white/10 text-white/60" : "bg-[#E6F5EB] border-[#A3C68C]/20 text-[#6F8F74]"} text-[13px] font-bold text-center`}>
            아이를 등록하고 맞춤 정책과 리포트를 받아보세요!
          </div>
        )}

        {/* 프로필 사진 섹션 */}
        <div className="flex flex-col items-center mb-12">
          <div className="relative cursor-pointer" onClick={() => !isLoading && fileInputRef.current?.click()}>
            <div className={`w-32 h-32 p-2 pb-8 rounded-sm shadow-2xl rotate-[3deg] transition-all duration-500 ${isNightMode ? "bg-white/10 backdrop-blur-md border border-white/20" : "bg-white border-white"}`}>
              <div className={`w-full h-full overflow-hidden relative ${isNightMode ? "bg-white/5" : "bg-[#F9F5F0]/50"}`}>
                {profileImagePreview ? <img src={profileImagePreview} className="w-full h-full object-cover" /> : <div className={`w-full h-full flex items-center justify-center ${isNightMode ? "text-white/20" : "text-[#EADFC8]"}`}><Camera size={40} /></div>}
              </div>
              <div className={`absolute bottom-1.5 left-0 right-0 text-center text-[9px] font-black tracking-widest ${isNightMode ? "text-white/20" : "text-[#EADFC8]"}`}>BABY PHOTO</div>
            </div>
            <div className={`absolute -bottom-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-2 transition-all ${isNightMode ? "bg-white text-[#0F172A] border-[#0F172A]" : "bg-[#A3C68C] text-white border-white"}`}>
              <Plus size={24} strokeWidth={4} />
            </div>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
        </div>

        <div className={`rounded-[32px] p-8 border transition-all duration-500 space-y-8 ${isNightMode ? 'bg-white/5 border-white/10 backdrop-blur-md' : 'bg-white border-white shadow-[0_10px_30px_rgba(93,86,78,0.05)]'}`}>
          <Input 
            label="이름" 
            value={childName} 
            onChange={e => setChildName(e.target.value)} 
            placeholder="아이의 별명을 적어주세요" 
            className={isNightMode ? "bg-white/5 text-white border-white/10" : "bg-[#F9F5F0]/30 border-[#EADFC8]/30 focus:bg-white transition-all"} 
          />
          
          <div className="flex flex-col gap-2">
            <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${isNightMode ? "text-white/40" : "text-[#8B7E74]"}`}>성별</label>
            <div className="flex gap-2">
              {['M', 'F'].map(g => (
                <button 
                  key={g} 
                  onClick={() => setGender(g as 'M' | 'F')} 
                  className={`flex-1 py-4 rounded-2xl font-black text-sm transition-all ${
                    gender === g 
                      ? (isNightMode ? "bg-white text-[#0F172A]" : "bg-[#A3C68C] text-white shadow-md") 
                      : (isNightMode ? "bg-white/5 text-white/40 border border-white/5" : "bg-white text-[#8B7E74] border border-[#EADFC8]/40 hover:bg-[#F9F5F0]/50")
                  }`}
                >
                  {g === 'M' ? '남자아이' : '여자아이'}
                </button>
              ))}
            </div>
          </div>

          <Input 
            label="태어난 날" 
            type="date" 
            value={birthDate} 
            onChange={e => setBirthDate(e.target.value)} 
            max={todayDateString} 
            className={isNightMode ? "bg-white/5 text-white border-white/10" : "bg-[#F9F5F0]/30 border-[#EADFC8]/30 focus:bg-white transition-all"} 
          />
        </div>
      </div>
    </div>
  );
};

export default ChildEditPage;