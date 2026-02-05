import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { mileageApi } from "../../../shared/api/mileage";
import { useAuthStore } from "../../../entities/user/model/store";
import { memberApi } from "../../../shared/api/member";
import treeBasic from "../../chat/assets/tree_basic.png";
import Modal from "../../../shared/ui/Modal/Modal";

// 아이템 타입 정의
interface AvatarItem {
  id: number;
  name: string;
  icon: string;
  cost: number;
}

const AvatarPage = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const [selectedItems, setSelectedItems] = useState<number[]>([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  // 임시 아이템 데이터 (추후 API로 교체 가능)
  const avatarItems: AvatarItem[] = [
    { id: 1, name: "모자1", icon: "🎩", cost: 1 },
    { id: 2, name: "모자2", icon: "🧢", cost: 1 },
    { id: 3, name: "안경1", icon: "👓", cost: 1 },
    { id: 4, name: "안경2", icon: "🕶️", cost: 1 },
    { id: 5, name: "옷1", icon: "👕", cost: 1 },
    { id: 6, name: "옷2", icon: "👔", cost: 1 },
    { id: 7, name: "신발1", icon: "👟", cost: 1 },
    { id: 8, name: "신발2", icon: "", cost: 1 },
  ];

  // 아이템 선택/해제 토글
  const toggleItem = (itemId: number) => {
    setSelectedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId],
    );
  };

  // 총 차감될 마일리지 계산
  const getTotalCost = () => {
    return selectedItems.reduce((total, itemId) => {
      const item = avatarItems.find((i) => i.id === itemId);
      return total + (item?.cost || 0);
    }, 0);
  };

  // 확정 버튼 클릭
  const handleConfirm = async () => {
    const totalCost = getTotalCost();

    // 마일리지 부족 체크
    if ((user?.mileage || 0) < totalCost) {
      showAlert("마일리지가 부족합니다.");
      return;
    }

    try {
      // 마일리지 차감 API 호출
      const response = await mileageApi.deduct(totalCost);
      if (response.code === "SUCCESS") {
        // 회원 정보 다시 조회하여 업데이트된 마일리지 반영
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          setUser(memberRes.data);
        }

        showAlert(`${totalCost} 마일리지가 차감되었습니다.`);
        navigate("/main/children");
      }
    } catch (error) {
      console.error("Failed to deduct mileage:", error);
      showAlert("마일리지 차감에 실패했습니다.");
    }
  };

  return (
    <>
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />
      <div className="min-h-screen bg-[#F5F9F6] font-nanum max-w-[450px] mx-auto relative pt-[60px]">
        {/* 뒤로가기 버튼 */}
        <button
          onClick={() => navigate("/main/children")}
          className="absolute top-[30px] left-[20px] w-[45px] h-[45px] rounded-full bg-[#A5B68D] flex items-center justify-center shadow-md z-10"
        >
          <ArrowLeft size={28} color="#FFFFFF" strokeWidth={3} />
        </button>

        {/* 마일리지 표시 */}
        <div className="flex justify-center mb-5 mt-8">
          <div className="w-64 bg-[#52C41A20] border-2 border-[#52C41A90] rounded-full px-4 py-2 flex items-center justify-center">
            <span className="text-lg font-bold text-[#5D8E6C]">
              마일리지: {user?.mileage || 0} M
            </span>
          </div>
        </div>

        {/* 아바타 이미지 */}
        <div className="flex justify-center mb-8">
          <div className="w-64 h-64 bg-[#E8F3E8] rounded-[40px] flex items-center justify-center relative">
            {/* 기본 캐릭터 이미지 */}
            <img
              src={treeBasic}
              alt="Character"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        {/* 미리 보기 버튼 */}
        <div className="flex justify-center mb-6">
          <button
            onClick={() => setShowConfirmModal(true)}
            className="w-12 h-12 rounded-full bg-[#52C41A] flex items-center justify-center shadow-md"
          >
            <Check size={28} color="#FFFFFF" strokeWidth={3} />
          </button>
        </div>

        {/* 아이템 그리드 */}
        <div className="px-5 mb-8">
          <div className="grid grid-cols-4 gap-3">
            {avatarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => toggleItem(item.id)}
                className={`aspect-square rounded-2xl flex flex-col items-center justify-center transition-all ${
                  selectedItems.includes(item.id)
                    ? "bg-[#52C41A] text-white shadow-lg"
                    : "bg-[#52C41A20] text-gray-600 border-2 border-[#C8DED0]"
                }`}
              >
                <span className="text-3xl">{item.icon}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 확정 모달 */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-5">
            <div className="bg-[#F5F9F6] rounded-[40px] p-8 w-full max-w-[350px] flex flex-col items-center border-4 border-[#52C41A]">
              <h3 className="text-xl font-bold mb-6 text-[#5D8E6C]">
                수정하시겠습니까?
              </h3>

              {/* 아바타 미리보기 */}
              <div className="w-48 h-48 bg-[#E4EFE7] rounded-[30px] flex items-center justify-center mb-8 border-2 border-[#52C41A]">
                <img
                  src={treeBasic}
                  alt="Character"
                  className="w-full h-full object-contain"
                />
              </div>

              <div className="flex gap-4 w-full">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 w-14 h-14 rounded-full border-2 border-[#52C41A] bg-white flex items-center justify-center hover:bg-[#E4EFE7] transition-colors"
                >
                  <span className="text-2xl text-[#5D8E6C]">✕</span>
                </button>
                <button
                  onClick={handleConfirm}
                  className="flex-1 w-14 h-14 rounded-full bg-[#52C41A] flex items-center justify-center shadow-lg hover:bg-[#4A7355] transition-colors"
                >
                  <span className="text-white text-2xl">✓</span>
                </button>
              </div>

              {/* 차감될 마일리지 표시 */}
              <p className="text-sm text-[#5D8E6C] mt-4 font-medium">
                {getTotalCost()} 마일리지가 차감됩니다
              </p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AvatarPage;
