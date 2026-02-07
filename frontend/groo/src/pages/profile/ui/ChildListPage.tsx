import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  User,
  Plus,
  Trash2,
  Edit2,
  Camera,
  X,
  Check,
} from "lucide-react";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import Modal from "../../../shared/ui/Modal/Modal";
import Input from "../../../shared/ui/Input/Input";
import Button from "../../../shared/ui/Button/Button";

const ChildListPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [children, setChildren] = useState<ChildData[]>([]);
  const [loading, setLoading] = useState(true);

  // 수정 모드 관련 상태
  const [editingChildId, setEditingChildId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editBirthDate, setEditBirthDate] = useState("");
  const [editGender, setEditGender] = useState<"M" | "F">("M");
  const [editProfileImageUrl, setEditProfileImageUrl] = useState<string | null>(
    null,
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 등록 모드 관련 상태
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newBirthDate, setNewBirthDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [newGender, setNewGender] = useState<"M" | "F">("M");
  const [newProfileImageUrl, setNewProfileImageUrl] = useState<string | null>(
    null,
  );
  const [isCreating, setIsCreating] = useState(false);
  const newFileInputRef = useRef<HTMLInputElement>(null);

  // 모달 관련 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [childToDelete, setChildToDelete] = useState<number | null>(null);
  const [isDeleteAgreed, setIsDeleteAgreed] = useState(false);
  const [isAlertModal, setIsAlertModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const showAlert = (msg: string) => {
    setAlertMessage(msg);
    setIsAlertModal(true);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/profile", { replace: true });
  };

  const fetchChildren = async () => {
    setLoading(true);
    try {
      const response = await childApi.getChildren();
      if (response.code === "SUCCESS") {
        // 백엔드 DTO에 gender가 포함되어 있으므로 바로 사용
        // 대소문자 통일을 위해 toUpperCase() 처리
        const list = response.data.map((child) => ({
          ...child,
          gender: (child.gender ? child.gender.toUpperCase() : "M") as
            | "M"
            | "F",
        }));
        setChildren(list);
      }
    } catch (error) {
      console.error("Failed to fetch children:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChildren();
  }, [location]);

  const handleEditClick = (child: ChildData) => {
    if (editingChildId === child.childId) {
      setEditingChildId(null);
    } else {
      // 백엔드에서 gender가 포함되어 오므로 목록 데이터를 바로 사용
      setEditName(child.nickname);
      setEditBirthDate(child.birthDate);
      setEditProfileImageUrl(child.profileImageUrl);
      setEditGender((child.gender?.toUpperCase() || "M") as "M" | "F");
      setEditingChildId(child.childId);
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "edit" | "new",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const response = await memberApi.uploadProfileImage(file);
      if (response.code === "SUCCESS") {
        if (type === "edit") {
          setEditProfileImageUrl(response.data.url);
        } else {
          setNewProfileImageUrl(response.data.url);
        }
      }
    } catch (error) {
      console.error("Image upload failed:", error);
      showAlert("이미지 업로드에 실패했습니다.");
    } finally {
      e.target.value = ""; // 초기화
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) {
      showAlert("이름을 입력해주세요.");
      return;
    }
    if (!newBirthDate) {
      showAlert("생일을 입력해주세요.");
      return;
    }

    setIsCreating(true);
    try {
      const response = await childApi.createChild({
        nickname: newName,
        birthDate: newBirthDate,
        gender: newGender,
        profileImageUrl: newProfileImageUrl,
      });

      if (response.code === "SUCCESS") {
        await fetchChildren(); // 서버에서 최신 데이터 재조회
        setIsAdding(false);
        // 필드 초기화
        setNewName("");
        setNewBirthDate(new Date().toISOString().split("T")[0]);
        setNewGender("M");
        setNewProfileImageUrl(null);
      } else {
        showAlert("등록에 실패했습니다.");
      }
    } catch (error) {
      console.error("Create failed:", error);
      showAlert("등록 중 오류가 발생했습니다.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdate = async (childId: number) => {
    if (!editName.trim()) {
      showAlert("이름을 입력해주세요.");
      return;
    }
    if (!editBirthDate) {
      showAlert("생일을 입력해주세요.");
      return;
    }

    setIsUpdating(true);
    try {
      // API 명세에 맞춰 필요한 필드만 전송 (PATCH이므로 변경된 것만 보내도 되지만,
      // 현재 상태값들을 묶어서 보냅니다.)
      const payload = {
        nickname: editName,
        birthDate: editBirthDate,
        gender: editGender || "M", // gender가 누락되지 않도록 함
        profileImageUrl: editProfileImageUrl,
      };

      console.log("PATCH payload:", payload);
      const response = await childApi.updateChild(childId, payload);
      console.log("PATCH response:", response);

      // 즉시 단건 조회로 서버 반영 상태를 확인하고 로컬 상태를 갱신
      try {
        const childRes = await childApi.getChild(childId);
        console.log("GET child after PATCH:", childRes);

        if (response.code === "SUCCESS") {
          if (childRes && childRes.code === "SUCCESS" && childRes.data) {
            const updated = {
              ...childRes.data,
              gender: (childRes.data.gender
                ? childRes.data.gender.toUpperCase()
                : "M") as "M" | "F",
            };
            setChildren((prev) =>
              prev.map((c) => (c.childId === childId ? updated : c)),
            );
          } else {
            // 단건 조회가 실패하면 전체 목록을 재조회해서 보수적으로 동기화
            await fetchChildren();
          }

          setEditingChildId(null);
        } else {
          showAlert(response.message || "수정에 실패했습니다.");
        }
      } catch (err) {
        console.error("Failed to GET child after PATCH:", err);
        // 조회 실패 시에도 전체 목록 재조회로 상태를 맞춘다
        await fetchChildren();
        setEditingChildId(null);
      }
    } catch (error) {
      console.error("Update failed:", error);
      showAlert("수정 중 오류가 발생했습니다. 입력을 확인해주세요.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteClick = (childId: number, name: string) => {
    setChildToDelete(childId);
    setModalMessage(`${name}의 정보를 삭제하시겠습니까?`);
    setIsDeleteAgreed(false); // 모달 열 때마다 동의 상태 초기화
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (childToDelete === null || !isDeleteAgreed) return;

    try {
      const response = await childApi.deleteChild(childToDelete);
      if (response.code === "SUCCESS") {
        setChildren(
          children.filter((child) => child.childId !== childToDelete),
        );
      } else {
        showAlert("삭제에 실패했습니다.");
      }
    } catch (error) {
      console.error("Failed to delete child:", error);
      showAlert("삭제 중 오류가 발생했습니다.");
    } finally {
      setIsModalOpen(false);
      setChildToDelete(null);
      setIsDeleteAgreed(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F5F0] font-nanum max-w-[450px] mx-auto flex flex-col relative">
      <Modal isOpen={isAlertModal} message={alertMessage} onClose={() => setIsAlertModal(false)} />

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
          우리 아이들
        </h1>
        <div className="w-10 h-10" aria-hidden />
      </header>

      <div className="flex-1 p-6 overflow-y-auto animate-in fade-in duration-700">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-10 h-10 border-4 border-[#A3C68C]/20 border-t-[#A3C68C] rounded-full animate-spin" />
            <p className="text-xs text-[#8B7E74] font-black tracking-widest uppercase opacity-60">Loading Little Ones</p>
          </div>
        ) : children.length > 0 ? (
          <div className="space-y-5">
            {children.map((child, index) => (
              <div 
                key={child.childId} 
                className="animate-in slide-in-from-bottom-4 duration-500 fill-mode-backwards"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div
                  className={`bg-white rounded-[32px] p-5 shadow-sm border-2 transition-all duration-300 relative overflow-hidden ${
                    editingChildId === child.childId ? "border-[#A3C68C] scale-[1.02] shadow-lg" : "border-white"
                  }`}
                >
                  {/* Deco Tag */}
                  <div className={`absolute top-0 left-10 w-8 h-1.5 rounded-full opacity-20 ${child.gender === "M" ? "bg-blue-400" : "bg-pink-400"}`} />

                  <div className="flex items-center gap-5">
                    {/* 프로필 이미지 - 둥근 조약돌 스타일 */}
                    <div className="w-20 h-20 rounded-3xl bg-gray-50 flex items-center justify-center overflow-hidden shrink-0 border-2 border-white shadow-inner">
                      {child.profileImageUrl ? (
                        <img src={child.profileImageUrl} alt={child.nickname} className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-[#EADFC8]"><User size={36} strokeWidth={1.5} /></div>
                      )}
                    </div>

                    {/* 정보 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-lg font-black text-[#5D564E] truncate">
                          {child.nickname}
                        </span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter ${
                          child.gender === "M" ? "bg-blue-50 text-blue-400" : "bg-pink-50 text-pink-400"
                        }`}>
                          {child.gender === "M" ? "남" : "여"}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[#8B7E74]">
                        생일 : <span className="text-[#A3C68C]">{child.birthDate.replace(/-/g, ".")}</span>
                      </p>
                    </div>

                    {/* 작업 버튼 */}
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleEditClick(child)}
                        className={`w-9 h-9 rounded-2xl flex items-center justify-center shadow-sm transition-all active:scale-90 ${
                          editingChildId === child.childId ? "bg-[#5D564E] text-white" : "bg-gray-50 text-[#8B7E74] hover:bg-white hover:text-[#A3C68C]"
                        }`}
                      >
                        {editingChildId === child.childId ? <X size={18} strokeWidth={3} /> : <Edit2 size={18} strokeWidth={2.5} />}
                      </button>
                      <button
                        onClick={() => handleDeleteClick(child.childId, child.nickname)}
                        className="w-9 h-9 rounded-2xl bg-red-50 text-red-200 flex items-center justify-center hover:bg-red-100 hover:text-red-400 transition-all active:scale-90 shadow-sm"
                      >
                        <Trash2 size={18} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>

                  {/* 수정 폼 (카드 내부 확장) */}
                  {editingChildId === child.childId && (
                    <div className="mt-6 pt-6 border-t border-gray-50 flex flex-col gap-6 animate-in zoom-in-95 duration-300">
                      <div className="flex flex-col items-center gap-4">
                        <div className="relative group">
                          <div 
                            className="w-24 h-24 rounded-3xl bg-gray-50 flex items-center justify-center overflow-hidden border-4 border-white shadow-md cursor-pointer active:scale-95 transition-transform"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            {editProfileImageUrl ? (
                              <img src={editProfileImageUrl} alt="Preview" className="w-full h-full object-cover" />
                            ) : (
                              <div className="text-gray-200"><Camera size={32} /></div>
                            )}
                          </div>
                          <button className="absolute -bottom-1 -right-1 w-8 h-8 bg-[#A3C68C] text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white"><Plus size={16} strokeWidth={4}/></button>
                        </div>
                        <input ref={fileInputRef} type="file" accept="image/*" onChange={(e) => handleImageUpload(e, "edit")} className="hidden" />
                      </div>

                      <div className="space-y-4">
                        <Input label="이름 수정" value={editName} onChange={(e) => setEditName(e.target.value)} disabled={isUpdating} />
                        <div className="flex flex-col gap-2">
                          <label className="text-[11px] font-black text-[#A3C68C] uppercase tracking-widest ml-1">성별</label>
                          <div className="flex gap-2">
                            {['M', 'F'].map(g => (
                              <button 
                                key={g} 
                                onClick={() => setEditGender(g as "M" | "F")}
                                className={`flex-1 py-3 rounded-2xl border-2 font-black text-sm transition-all ${
                                  editGender === g ? "bg-[#A3C68C] border-[#A3C68C] text-white shadow-md" : "bg-gray-50 border-transparent text-[#8B7E74]"
                                }`}
                              >
                                {g === 'M' ? '남자아이' : '여자아이'}
                              </button>
                            ))}
                          </div>
                        </div>
                        <Input label="생일 수정" type="date" value={editBirthDate} onChange={(e) => setEditBirthDate(e.target.value)} disabled={isUpdating} />
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button variant="ghost" size="full" onClick={() => setEditingChildId(null)} disabled={isUpdating}>취소</Button>
                        <Button variant="primary" size="full" onClick={() => handleUpdate(child.childId)} isLoading={isUpdating}>변경 내용 저장</Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : !isAdding ? (
          <div className="text-center py-24 flex flex-col items-center animate-in fade-in duration-1000">
            <div className="w-24 h-24 bg-white rounded-[40px] flex items-center justify-center text-[#EADFC8] shadow-sm border border-white mb-6 rotate-3">
              <Plus size={48} strokeWidth={1.5} />
            </div>
            <p className="text-[#5D564E] font-black opacity-40">아직 등록된 아이가 없어요</p>
            <p className="text-[11px] text-[#8B7E74] mt-1 font-bold">우리 아이의 첫 기록을 시작해보세요!</p>
          </div>
        ) : null}

        {/* 새 아기 등록 폼 (카드) */}
        {isAdding && (
          <div className="mt-4 bg-white rounded-[40px] p-8 shadow-xl border-4 border-[#A3C68C]/10 flex flex-col gap-8 animate-in slide-in-from-bottom-8 duration-500">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#E6F5EB] flex items-center justify-center text-[#A3C68C] shadow-inner">
                <Plus size={24} strokeWidth={3} />
              </div>
              <h3 className="text-xl font-black text-[#5D564E] tracking-tight">아이 등록</h3>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div 
                  className="w-28 h-28 rounded-[32px] bg-gray-50 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg cursor-pointer active:scale-95 transition-transform"
                  onClick={() => newFileInputRef.current?.click()}
                >
                  {newProfileImageUrl ? (
                    <img src={newProfileImageUrl} alt="New Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-[#EADFC8] flex flex-col items-center gap-1">
                      <Camera size={32} strokeWidth={1.5} />
                    </div>
                  )}
                </div>
                <button className="absolute -bottom-1 -right-1 w-9 h-9 bg-[#A3C68C] text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white"><Plus size={20} strokeWidth={4}/></button>
              </div>
              <input ref={newFileInputRef} type="file" accept="image/*" onChange={(e) => handleImageUpload(e, "new")} className="hidden" />
            </div>

            <div className="space-y-6">
              <Input label="아이 이름" placeholder="사랑스러운 별명을 지어주세요" value={newName} onChange={(e) => setNewName(e.target.value)} disabled={isCreating} />
              
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-black text-[#A3C68C] uppercase tracking-widest ml-1">성별</label>
                <div className="flex gap-2">
                  {['M', 'F'].map(g => (
                    <button 
                      key={g} 
                      onClick={() => setNewGender(g as "M" | "F")}
                      className={`flex-1 py-4 rounded-[20px] border-2 font-black text-sm transition-all ${
                        newGender === g ? "bg-[#A3C68C] border-[#A3C68C] text-white shadow-md" : "bg-gray-50 border-transparent text-[#8B7E74]"
                      }`}
                    >
                      {g === 'M' ? '남자아이' : '여자아이'}
                    </button>
                  ))}
                </div>
              </div>

              <Input label="태어난 날" type="date" value={newBirthDate} onChange={(e) => setNewBirthDate(e.target.value)} disabled={isCreating} />
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="ghost" size="full" onClick={() => setIsAdding(false)} disabled={isCreating}>취소하기</Button>
              <Button variant="primary" size="full" onClick={handleCreate} isLoading={isCreating}>아이 등록 완료</Button>
            </div>
          </div>
        )}

        {/* 막내 추가 버튼 */}
        {!loading && !isAdding && (
          <div className="px-2 mt-8 animate-in fade-in duration-1000">
            <button
              onClick={() => { setIsAdding(true); setEditingChildId(null); }}
              className="w-full py-5 bg-[#5D564E] text-white rounded-[28px] font-black text-base flex items-center justify-center gap-3 shadow-xl shadow-[#5D564E]/20 hover:scale-[1.02] active:scale-95 transition-all group"
            >
              <Plus size={24} strokeWidth={4} className="group-hover:rotate-90 transition-transform duration-300" />
              아이 등록하기
            </button>
          </div>
        )}
      </div>

      {/* 삭제 확인 모달 - 고도화 */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 backdrop-blur-md animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-black/40" onClick={() => setIsModalOpen(false)} />
          <div className="relative w-full max-w-[340px] bg-white rounded-[40px] shadow-2xl p-8 flex flex-col items-center animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 rounded-[24px] bg-red-50 flex items-center justify-center text-red-400 mb-6 shadow-inner">
              <Trash2 size={32} strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-black text-gray-800 mb-2">정말 삭제할까요?</h3>
            <p className="text-sm text-gray-400 text-center mb-8 font-medium leading-relaxed">
              아이의 소중한 기록들이<br />
              모두 사라지게 됩니다.
            </p>

            <label className="flex items-center gap-3 mb-8 cursor-pointer group bg-gray-50 px-4 py-3 rounded-2xl w-full border border-gray-100">
              <input type="checkbox" checked={isDeleteAgreed} onChange={(e) => setIsDeleteAgreed(e.target.checked)} className="hidden" />
              <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                isDeleteAgreed ? "bg-red-400 border-red-400" : "border-gray-200 group-hover:border-red-300"
              }`}>
                {isDeleteAgreed && <Check size={14} className="text-white" strokeWidth={4} />}
              </div>
              <span className="text-xs text-gray-500 font-bold">확인했습니다. 삭제할게요.</span>
            </label>

            <div className="flex gap-2 w-full">
              <Button variant="ghost" size="full" onClick={() => setIsModalOpen(false)}>아니오</Button>
              <Button
                variant="primary"
                size="full"
                className="bg-[#FFF0E3] !text-[#8B5A34] hover:bg-[#FFE4D6] border border-[#F7D7BE] shadow-none"
                onClick={confirmDelete}
                disabled={!isDeleteAgreed}
              >
                삭제하기
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChildListPage;
