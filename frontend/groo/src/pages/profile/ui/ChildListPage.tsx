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
    <div className="min-h-screen bg-[#F8F9FA] font-nanum max-w-[450px] mx-auto flex flex-col">
      {/* Alert 모달 */}
      <Modal
        isOpen={isAlertModal}
        message={alertMessage}
        onClose={() => setIsAlertModal(false)}
      />
      {/* 헤더 */}
      <div className="bg-white px-5 py-4 flex items-center shadow-sm sticky top-0 z-10">
        <button
          onClick={() => navigate("/profile")}
          className="p-1 -ml-1 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="ml-4 text-lg font-bold text-gray-800">아기 정보 관리</h1>
      </div>

      <div className="flex-1 p-5 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#52C41A]"></div>
          </div>
        ) : children.length > 0 ? (
          <div className="grid gap-4">
            {children.map((child) => (
              <div key={child.childId} className="flex flex-col gap-2">
                <div
                  className={`bg-white rounded-2xl p-4 shadow-sm border ${
                    editingChildId === child.childId
                      ? "border-[#52C41A]"
                      : "border-[#F0F0F0]"
                  } flex items-center gap-4 animate-fade-in transition-all`}
                >
                  {/* 프로필 이미지 (없을 시 기본 아이콘) */}
                  <div className="w-16 h-16 rounded-full bg-[#F5F5F5] flex items-center justify-center overflow-hidden shrink-0 border border-[#EEE]">
                    {child.profileImageUrl ? (
                      <img
                        src={child.profileImageUrl}
                        alt={child.nickname}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={30} className="text-[#CCC]" />
                    )}
                  </div>

                  {/* 정보 */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-[#333]">
                        {child.nickname}
                      </span>
                      {/* 백엔드 DTO에 gender가 추가되면 아래 태그가 자동으로 표시됩니다 */}
                      {child.gender && (
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                            child.gender === "M"
                              ? "bg-blue-50 text-blue-500"
                              : "bg-pink-50 text-pink-500"
                          }`}
                        >
                          {child.gender === "M" ? "남자아이" : "여자아이"}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 font-medium">
                      생일: {child.birthDate.replace(/-/g, ".")}
                    </div>
                  </div>

                  {/* 작업 버튼 */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditClick(child)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                        editingChildId === child.childId
                          ? "bg-[#52C41A] text-white"
                          : "bg-[#F5F5F5] text-[#888] hover:bg-[#E8F5E9] hover:text-[#52C41A]"
                      }`}
                      title="수정"
                    >
                      {editingChildId === child.childId ? (
                        <X size={16} />
                      ) : (
                        <Edit2 size={16} />
                      )}
                    </button>
                    <button
                      onClick={() =>
                        handleDeleteClick(child.childId, child.nickname)
                      }
                      className="w-9 h-9 rounded-full bg-[#F5F5F5] flex items-center justify-center text-[#888] hover:bg-red-50 hover:text-red-500 transition-colors"
                      title="삭제"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* 수정 폼 (펼쳐지는 부분) */}
                {editingChildId === child.childId && (
                  <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#52C41A] flex flex-col gap-4 animate-fade-in-down">
                    <div className="flex items-center gap-4">
                      <div
                        className="relative w-16 h-16 rounded-full bg-[#F5F5F5] flex items-center justify-center overflow-hidden border border-[#EEE] cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {editProfileImageUrl ? (
                          <img
                            src={editProfileImageUrl}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User size={30} className="text-[#CCC]" />
                        )}
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <Camera size={16} className="text-white" />
                        </div>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, "edit")}
                        className="hidden"
                      />
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#52C41A]"
                          placeholder="이름"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditGender("M")}
                            className={`flex-1 py-2 text-xs rounded-lg border transition-all ${
                              editGender === "M"
                                ? "bg-blue-50 border-blue-200 text-blue-600 font-bold"
                                : "bg-gray-50 border-gray-100 text-gray-400"
                            }`}
                          >
                            남자
                          </button>
                          <button
                            onClick={() => setEditGender("F")}
                            className={`flex-1 py-2 text-xs rounded-lg border transition-all ${
                              editGender === "F"
                                ? "bg-pink-50 border-pink-200 text-pink-600 font-bold"
                                : "bg-gray-50 border-gray-100 text-gray-400"
                            }`}
                          >
                            여자
                          </button>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] text-gray-400 ml-1 mb-1 block font-bold">
                        생일
                      </label>
                      <input
                        type="date"
                        value={editBirthDate}
                        onChange={(e) => setEditBirthDate(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#52C41A]"
                      />
                    </div>
                    <div className="flex gap-2 mt-1">
                      <button
                        onClick={() => setEditingChildId(null)}
                        className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors"
                      >
                        취소
                      </button>
                      <button
                        onClick={() => handleUpdate(child.childId)}
                        disabled={isUpdating}
                        className="flex-1 py-3 bg-[#52C41A] text-white rounded-xl text-sm font-bold shadow-md hover:bg-[#45AD15] transition-colors flex items-center justify-center gap-2"
                      >
                        {isUpdating ? (
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <Check size={16} strokeWidth={3} />
                        )}
                        저장하기
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : !isAdding ? (
          <div className="text-center py-20 text-gray-400">
            <div className="mb-4 flex justify-center text-gray-200">
              <User size={60} />
            </div>
            아기 정보를 등록해주세요
          </div>
        ) : null}

        {/* 새 아기 등록 폼 (카드로 표시) */}
        {isAdding && (
          <div className="mt-4 bg-white rounded-2xl p-5 shadow-sm border border-[#52C41A] flex flex-col gap-4 animate-fade-in-down">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-8 h-8 rounded-full bg-[#E8F5E9] flex items-center justify-center text-[#52C41A]">
                <Plus size={18} strokeWidth={3} />
              </div>
              <span className="font-bold text-gray-800">새 아기 등록</span>
            </div>

            <div className="flex items-center gap-4">
              <div
                className="relative w-16 h-16 rounded-full bg-[#F5F5F5] flex items-center justify-center overflow-hidden border border-[#EEE] cursor-pointer"
                onClick={() => newFileInputRef.current?.click()}
              >
                {newProfileImageUrl ? (
                  <img
                    src={newProfileImageUrl}
                    alt="New Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={30} className="text-[#CCC]" />
                )}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <Camera size={16} className="text-white" />
                </div>
              </div>
              <input
                ref={newFileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, "new")}
                className="hidden"
              />
              <div className="flex-1 space-y-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#52C41A]"
                  placeholder="아기 이름 (별명)"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setNewGender("M")}
                    className={`flex-1 py-2 text-xs rounded-lg border transition-all ${
                      newGender === "M"
                        ? "bg-blue-50 border-blue-200 text-blue-600 font-bold"
                        : "bg-gray-50 border-gray-100 text-gray-400"
                    }`}
                  >
                    남자
                  </button>
                  <button
                    onClick={() => setNewGender("F")}
                    className={`flex-1 py-2 text-xs rounded-lg border transition-all ${
                      newGender === "F"
                        ? "bg-pink-50 border-pink-200 text-pink-600 font-bold"
                        : "bg-gray-50 border-gray-100 text-gray-400"
                    }`}
                  >
                    여자
                  </button>
                </div>
              </div>
            </div>
            <div>
              <label className="text-[11px] text-gray-400 ml-1 mb-1 block font-bold">
                생일
              </label>
              <input
                type="date"
                value={newBirthDate}
                onChange={(e) => setNewBirthDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#52C41A]"
              />
            </div>
            <div className="flex gap-2 mt-1">
              <button
                onClick={() => setIsAdding(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-bold hover:bg-gray-200 transition-colors"
              >
                취소
              </button>
              <button
                onClick={handleCreate}
                disabled={isCreating}
                className="flex-1 py-3 bg-[#52C41A] text-white rounded-xl text-sm font-bold shadow-md hover:bg-[#45AD15] transition-colors flex items-center justify-center gap-2"
              >
                {isCreating ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Check size={16} strokeWidth={3} />
                )}
                등록하기
              </button>
            </div>
          </div>
        )}

        {/* 막내 추가 버튼 (리스트 바로 아래) */}
        {!loading && !isAdding && (
          <button
            onClick={() => {
              setIsAdding(true);
              setEditingChildId(null); // 수정 중인 폼이 있다면 닫기
            }}
            className="w-full mt-6 py-4 bg-[#52C41A] text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-sm hover:bg-[#45AD15] active:scale-[0.98] transition-all"
          >
            <Plus size={20} strokeWidth={3} />
            막내 추가
          </button>
        )}
      </div>

      {/* 삭제 확인 모달 */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative w-full max-w-[320px] bg-white rounded-[24px] shadow-xl p-8 flex flex-col items-center">
            <h3 className="text-lg font-bold text-gray-800 mb-2">정보 삭제</h3>
            <p className="text-sm text-gray-600 text-center mb-6">
              {modalMessage}
            </p>

            {/* 동의 라디오 버튼 스타일 (체크박스 형태) */}
            <label className="flex items-center gap-2 mb-8 cursor-pointer group">
              <input
                type="checkbox"
                checked={isDeleteAgreed}
                onChange={(e) => setIsDeleteAgreed(e.target.checked)}
                className="hidden"
              />
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  isDeleteAgreed
                    ? "bg-[#52C41A] border-[#52C41A]"
                    : "border-gray-300 group-hover:border-[#52C41A]"
                }`}
              >
                {isDeleteAgreed && (
                  <Check size={12} className="text-white" strokeWidth={4} />
                )}
              </div>
              <span className="text-sm text-gray-500 font-medium">
                내용을 확인했으며, 삭제에 동의합니다.
              </span>
            </label>

            <div className="flex gap-3 w-full">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 h-12 bg-gray-100 text-gray-500 font-bold rounded-xl hover:bg-gray-200 transition-colors"
              >
                취소
              </button>
              <button
                onClick={confirmDelete}
                disabled={!isDeleteAgreed}
                className={`flex-1 h-12 font-bold rounded-xl transition-all ${
                  isDeleteAgreed
                    ? "bg-red-500 text-white shadow-md hover:bg-red-600"
                    : "bg-gray-100 text-gray-300 cursor-not-allowed"
                }`}
              >
                삭제
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChildListPage;
