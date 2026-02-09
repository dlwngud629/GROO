// 회원가입4_주소 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Modal from "../../../shared/ui/Modal/Modal";
import SignupLayout from "../../../shared/ui/Layout/SignupLayout";
import Select from "../../../shared/ui/Input/Select";

const REGIONS = [
  "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시",
  "대전광역시", "울산광역시", "세종특별자치시", "경기도", "강원특별자치도",
  "충청북도", "충청남도", "전북특별자치도", "전라남도", "경상북도",
  "경상남도", "제주특별자치도",
];

const SignupPage_4 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedRegion, setSelectedRegion] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (!location.state) {
      showAlert("회원가입 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
      return;
    }
    if (typeof location.state.region === "string") {
      setSelectedRegion(location.state.region);
    }
  }, [location, navigate]);

  const handleSubmit = () => {
    if (!selectedRegion) return;
    navigate("/signup/5", {
      state: {
        ...location.state,
        region: selectedRegion,
      },
    });
  };

  const regionOptions = REGIONS.map(r => ({ value: r, label: r }));

  return (
    <SignupLayout
      step={4}
      title={<><span className="text-[#A3C68C]">활동 지역</span>을<br />선택해주세요.</>}
      onBack={() =>
        navigate("/signup/3", {
          state: {
            ...location.state,
            region: selectedRegion || location.state?.region,
          },
        })
      }
      onNext={handleSubmit}
      isNextDisabled={!selectedRegion}
    >
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="bg-white rounded-[32px] p-8 shadow-sm border border-white ">
          <Select
            options={regionOptions}
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="text-lg font-black text-[#5D564E]"
          />
        </div>
        
        <p className="px-4 text-[12px] text-[#8B7E74] font-bold leading-relaxed opacity-60">
          지역 정보를 입력하면 내 주변에서 받을 수 있는<br />
          다양한 복지 혜택 소식을 알려드려요!
        </p>
      </div>
    </SignupLayout>
  );
};

export default SignupPage_4;
