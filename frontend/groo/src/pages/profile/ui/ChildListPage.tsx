import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, User, Plus, Trash2, Edit2, Camera, X, Check } from "lucide-react";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
import Modal from "../../../shared/ui/Modal/Modal";
import Input from "../../../shared/ui/Input/Input";
import Button from "../../../shared/ui/Button/Button";

const MAX_CHILD_PROFILE_UPLOAD_SIZE = 15 * 1024 * 1024;

const ChildListPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const todayDateString = new Date().toISOString().split("T")[0];
  const [children, setChildren] = useState<ChildData[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingChildId, setEditingChildId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editBirthDate, setEditBirthDate] = useState("");
  const [editGender, setEditGender] = useState<"M" | "F">("M");
  const [editProfileImageUrl, setEditProfileImageUrl] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newBirthDate, setNewBirthDate] = useState(new Date().toISOString().split("T")[0]);
  const [newGender, setNewGender] = useState<"M" | "F">("M");
  const [newProfileImageUrl, setNewProfileImageUrl] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const newFileInputRef = useRef<HTMLInputElement>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [childToDelete, setChildToDelete] = useState<number | null>(null);
  const [isDeleteAgreed, setIsDeleteAgreed] = useState(false);
  const [isAlertModal, setIsAlertModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const showAlert = (msg: string) => { setAlertMessage(msg); setIsAlertModal(true); };
  const handleBack = () => navigate(-1);

  const fetchChildren = async () => {
    setLoading(true);
    try {
      const response = await childApi.getChildren();
      if (response.code === "SUCCESS") {
        setChildren(response.data.map(child => ({ ...child, gender: (child.gender?.toUpperCase() || "M") as "M" | "F" })));
      }
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchChildren(); }, [location]);

  const handleEditClick = (child: ChildData) => {
    if (editingChildId === child.childId) setEditingChildId(null);
    else {
      setEditName(child.nickname);
      setEditBirthDate(child.birthDate);
      setEditProfileImageUrl(child.profileImageUrl);
      setEditGender((child.gender?.toUpperCase() || "M") as "M" | "F");
      setEditingChildId(child.childId);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "edit" | "new") => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_CHILD_PROFILE_UPLOAD_SIZE) {
      showAlert("이미지 용량은 15MB 이하만 업로드할 수 있어요.");
      e.target.value = "";
      return;
    }
    try {
      const response = await memberApi.uploadProfileImage(file);
      if (response.code === "SUCCESS") {
        if (type === "edit") setEditProfileImageUrl(response.data.url);
        else setNewProfileImageUrl(response.data.url);
      }
    } finally { e.target.value = ""; }
  };

  const handleCreate = async () => {
    if (!newName.trim() || !newBirthDate) { showAlert("정보를 모두 입력해 주세요."); return; }
    setIsCreating(true);
    try {
      const response = await childApi.createChild({ nickname: newName, birthDate: newBirthDate, gender: newGender, profileImageUrl: newProfileImageUrl });
      if (response.code === "SUCCESS") {
        await fetchChildren();
        setIsAdding(false);
        setNewName("");
        setNewProfileImageUrl(null);
      }
    } finally { setIsCreating(false); }
  };

  const handleUpdate = async (childId: number) => {
    if (!editName.trim() || !editBirthDate) { showAlert("정보를 모두 입력해 주세요."); return; }
    setIsUpdating(true);
    try {
      await childApi.updateChild(childId, { nickname: editName, birthDate: editBirthDate, gender: editGender, profileImageUrl: editProfileImageUrl });
      await fetchChildren();
      setEditingChildId(null);
    } finally { setIsUpdating(false); }
  };

  const confirmDelete = async () => {
    if (childToDelete === null || !isDeleteAgreed) return;
    try {
      await childApi.deleteChild(childToDelete);
      setChildren(children.filter(c => c.childId !== childToDelete));
    } finally { setIsModalOpen(false); setChildToDelete(null); setIsDeleteAgreed(false); }
  };

  const itemCardClass = (isActive: boolean) => `rounded-[32px] p-6 border transition-all duration-500 relative overflow-hidden ${
    isActive 
      ? isNightMode ? "bg-white/10 border-white/30 shadow-2xl scale-[1.02]" : "bg-white border-[#EADFC8] shadow-lg scale-[1.02]"
      : isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md shadow-sm" : "bg-white border-white shadow-sm"
  }`;

  return (
    <div className={`min-h-[100dvh] font-nanum max-w-[450px] mx-auto flex flex-col relative transition-colors duration-700 ${isNightMode ? "bg-transparent text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
      <Modal isOpen={isAlertModal} message={alertMessage} onClose={() => setIsAlertModal(false)} />

      <header className={`h-[60px] backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-6 border-b transition-colors duration-500 ${isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/50 border-[#EADFC8]/30"}`}>
        <button onClick={handleBack} className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-95 ${isNightMode ? "bg-white/10 text-white border border-white/20" : "bg-white/80 text-[#5D564E] border border-white shadow-sm"}`}>
          <ArrowLeft size={22} strokeWidth={3} />
        </button>
        <span className="groo-header-title text-lg">우리 아이들</span>
        <div className="w-10" />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 animate-in fade-in duration-700 pb-24">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 opacity-20"><Plus size={48} className="animate-spin" /></div>
        ) : children.length > 0 ? (
          <div className="space-y-5">
            {children.map((child, index) => (
              <div key={child.childId} className={itemCardClass(editingChildId === child.childId)}>
                <div className="flex items-center gap-5">
                  <div className={`w-20 h-20 rounded-[28px] overflow-hidden border transition-all ${isNightMode ? "bg-white/10 border-white/20 shadow-inner" : "bg-gray-50 border-white shadow-sm"}`}>
                    {child.profileImageUrl ? <img src={child.profileImageUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center opacity-20"><User size={36} /></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-black truncate">{child.nickname}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${child.gender === 'M' ? 'bg-blue-500/10 text-blue-400' : 'bg-pink-500/10 text-pink-400'}`}>{child.gender === 'M' ? '남' : '여'}</span>
                    </div>
                    <p className="text-xs font-bold opacity-40">생일 : {child.birthDate.replace(/-/g, ".")}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <button onClick={() => handleEditClick(child)} className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all ${editingChildId === child.childId ? "bg-white text-[#0F172A]" : "bg-white/5 hover:bg-white/10"}`}><Edit2 size={18} /></button>
                    <button onClick={() => { setChildToDelete(child.childId); setModalMessage(`${child.nickname}의 정보를 삭제할까요?`); setIsModalOpen(true); }} className="w-9 h-9 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500/20"><Trash2 size={18} /></button>
                  </div>
                </div>

                {editingChildId === child.childId && (
                  <div className="mt-8 pt-8 border-t border-white/10 space-y-6 animate-in slide-in-from-top-4 duration-300">
                    <div className="flex flex-col items-center gap-4 mb-8">
                      <div className="relative cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <div className={`w-24 h-24 rounded-[32px] overflow-hidden border-4 ${isNightMode ? "border-white/20" : "border-gray-50"}`}>
                          {editProfileImageUrl ? <img src={editProfileImageUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center bg-white/5"><Camera size={32} className="opacity-20" /></div>}
                        </div>
                        <div className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center text-white shadow-lg ${isNightMode ? "bg-white/20" : "bg-[#A3C68C]"}`}><Plus size={18} strokeWidth={4}/></div>
                      </div>
                      <input ref={fileInputRef} type="file" accept="image/*" onChange={e => handleImageUpload(e, "edit")} className="hidden" />
                    </div>
                    <Input label="이름" value={editName} onChange={e => setEditName(e.target.value)} className={isNightMode ? "!bg-white/5 !text-white !border-white/10" : ""} />
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] font-black uppercase tracking-widest opacity-40">성별</label>
                      <div className="flex gap-2">
                        {['M', 'F'].map(g => (
                          <button key={g} onClick={() => setEditGender(g as 'M' | 'F')} className={`flex-1 py-4 rounded-2xl font-black text-sm transition-all ${editGender === g ? (isNightMode ? "bg-white text-[#0F172A]" : "bg-[#A3C68C] text-white") : (isNightMode ? "bg-white/5 text-white/40" : "bg-gray-50 text-gray-400")}`}>{g === 'M' ? '남자아이' : '여자아이'}</button>
                        ))}
                      </div>
                    </div>
                    <Input label="생일" type="date" value={editBirthDate} onChange={e => setEditBirthDate(e.target.value)} max={todayDateString} className={isNightMode ? "!bg-white/5 !text-white !border-white/10" : ""} />
                    <div className="flex gap-2 pt-4">
                      <Button variant="ghost" size="full" onClick={() => setEditingChildId(null)}>취소</Button>
                      <Button variant="primary" size="full" onClick={() => handleUpdate(child.childId)} isLoading={isUpdating}>저장하기</Button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : !isAdding && (
          <div className="text-center py-24 opacity-40"><p className="font-black">등록된 아이가 없어요</p></div>
        )}

        {isAdding && (
          <div
            className={`rounded-[32px] p-8 border space-y-8 animate-in slide-in-from-bottom-8 duration-500 ${
              isNightMode
                ? "bg-white/10 border-white/20 backdrop-blur-md"
                : "bg-white border-white shadow-[0_10px_30px_rgba(93,86,78,0.05)]"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                  isNightMode ? "bg-white/10" : "bg-[#E6F5EB]"
                }`}
              >
                <Plus
                  size={24}
                  strokeWidth={3}
                  className={isNightMode ? "text-white" : "text-[#6F8F74]"}
                />
              </div>
              <h3 className={`text-xl font-black ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>아이 등록</h3>
            </div>
            <div className="flex flex-col items-center gap-4">
              <div className="relative cursor-pointer" onClick={() => newFileInputRef.current?.click()}>
                <div
                  className={`w-24 h-24 rounded-[32px] overflow-hidden border-4 ${
                    isNightMode ? "border-white/20" : "border-gray-50"
                  }`}
                >
                  {newProfileImageUrl ? (
                    <img src={newProfileImageUrl} className="w-full h-full object-cover" />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center ${isNightMode ? "bg-white/5" : "bg-[#F9F5F0]/50"}`}>
                      <Camera size={32} className={isNightMode ? "opacity-20 text-white" : "opacity-20 text-[#EADFC8]"} />
                    </div>
                  )}
                </div>
                <div
                  className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center ${
                    isNightMode ? "bg-white/20 text-white" : "bg-[#A3C68C] text-white"
                  }`}
                >
                  <Plus size={18} strokeWidth={4} />
                </div>
              </div>
              <input ref={newFileInputRef} type="file" accept="image/*" onChange={e => handleImageUpload(e, "new")} className="hidden" />
            </div>
            <div className="space-y-6">
              <Input
                label="아이 이름"
                placeholder="사랑스러운 별명"
                value={newName}
                onChange={e => setNewName(e.target.value)}
                className={
                  isNightMode
                    ? "!bg-white/5 !text-white !border-white/10"
                    : "bg-[#F9F5F0]/30 border-[#EADFC8]/30 focus:bg-white transition-all"
                }
              />
              <div className="flex flex-col gap-2">
                <label className={`text-[10px] font-black uppercase tracking-widest ${isNightMode ? "opacity-40" : "text-[#8B7E74]"}`}>성별</label>
                <div className="flex gap-2">
                  {['M', 'F'].map(g => (
                    <button
                      key={g}
                      onClick={() => setNewGender(g as 'M' | 'F')}
                      className={`flex-1 py-4 rounded-2xl font-black text-sm transition-all ${
                        newGender === g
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
                value={newBirthDate}
                onChange={e => setNewBirthDate(e.target.value)}
                max={todayDateString}
                className={
                  isNightMode
                    ? "!bg-white/5 !text-white !border-white/10"
                    : "bg-[#F9F5F0]/30 border-[#EADFC8]/30 focus:bg-white transition-all"
                }
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button variant="ghost" size="full" onClick={() => setIsAdding(false)}>취소</Button>
              <Button variant="primary" size="full" onClick={handleCreate} isLoading={isCreating}>등록 완료</Button>
            </div>
          </div>
        )}

        {!loading && !isAdding && (
          <button onClick={() => { setIsAdding(true); setEditingChildId(null); }} className={`w-full py-5 rounded-[28px] font-black text-base flex items-center justify-center gap-3 transition-all active:scale-95 ${isNightMode ? "bg-white/10 text-white border border-white/20 shadow-xl" : "bg-[#5D564E] text-white shadow-lg"}`}>
            <Plus size={24} strokeWidth={4} /> 아이 등록하기
          </button>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 backdrop-blur-md bg-black/60 animate-in fade-in duration-300">
          <div className={`w-full max-w-[340px] rounded-[40px] p-8 flex flex-col items-center animate-in zoom-in-95 duration-300 ${isNightMode ? "bg-[#1E293B] border border-white/10" : "bg-white"}`}>
            <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center mb-6 ${isNightMode ? "bg-red-500/10 text-red-400" : "bg-red-50 text-red-400"}`}><Trash2 size={32} /></div>
            <h3 className="text-xl font-black mb-2 text-center">{modalMessage}</h3>
            <p className="text-sm text-center mb-8 opacity-40 leading-relaxed">아이의 소중한 기록들이<br />모두 사라지게 됩니다.</p>
            <label className={`flex items-center gap-3 mb-8 cursor-pointer w-full p-4 rounded-2xl border transition-all ${isNightMode ? "bg-white/5 border-white/10" : "bg-gray-50 border-gray-100"}`}>
              <input type="checkbox" checked={isDeleteAgreed} onChange={e => setIsDeleteAgreed(e.target.checked)} className="hidden" />
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${isDeleteAgreed ? "bg-red-400 border-red-400" : "border-white/20"}`}>{isDeleteAgreed && <Check size={14} className="text-white" strokeWidth={4} />}</div>
              <span className="text-xs font-bold opacity-60">확인했습니다. 삭제할게요.</span>
            </label>
            <div className="flex gap-2 w-full">
              <Button variant="ghost" size="full" onClick={() => setIsModalOpen(false)}>아니오</Button>
              <Button variant="primary" size="full" className="bg-red-400 !text-white" onClick={confirmDelete} disabled={!isDeleteAgreed}>삭제하기</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChildListPage;
