// 회원가입4_주소 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, ChevronDown } from "lucide-react";
import Modal from "../../../shared/ui/Modal/Modal";

const REGIONS = [
  "서울특별시",
  "부산광역시",
  "대구광역시",
  "인천광역시",
  "광주광역시",
  "대전광역시",
  "울산광역시",
  "세종특별자치시",
  "경기도",
  "강원특별자치도",
  "충청북도",
  "충청남도",
  "전북특별자치도",
  "전라남도",
  "경상북도",
  "경상남도",
  "제주특별자치도",
];

const SignupPage_4 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [selectedRegion, setSelectedRegion] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 모달 관련 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    // SignupPage_3에서 전달한 정보를 가져옴
    if (location.state) {
      setEmail(location.state.email || "");
      setNickname(location.state.nickname || "");
      setProfileImage(location.state.profileImage || null);
    } else {
      // 정보가 없으면 다시 1단계로 이동
      showAlert("회원가입 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
    }
  }, [location, navigate]);

  /** 지역 선택 핸들러 */
  const handleSelectRegion = (region: string) => {
    setSelectedRegion(region);
    setIsDropdownOpen(false);
  };

  /** 확인 버튼 핸들러 */
  const handleSubmit = () => {
    if (!selectedRegion) {
      return;
    }

    // 다음 단계로 이동 (모든 정보 전달)
    navigate("/signup/5", {
      state: {
        email,
        nickname,
        profileImage,
        region: selectedRegion,
        // 카카오 관련 정보 유지
        providerId: location.state?.providerId,
        isKakao: location.state?.isKakao,
        kakaoAccessToken: location.state?.kakaoAccessToken,
      },
    });
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto font-nanum overflow-y-hidden">
      {/* 모달 메시지 창 */}
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      {/* 헤더: 뒤로가기 및 단계 표시 */}
      <header className="flex justify-between items-center mb-10">
        <button
          onClick={() => navigate("/signup/3")}
          className="w-10 h-10 flex items-center justify-center bg-groo-green-1/20 rounded-full text-groo-green-1"
        >
          <ChevronLeft size={24} />
        </button>
        <span className="text-gray-400 font-medium text-[18px]">4 / 6</span>
      </header>

      {/* 타이틀 섹션 */}
      <div className="mb-12">
        <h2 className="text-[26px] font-bold leading-tight text-gray-800">
          <span className="text-groo-green-1">주소</span>를 입력하세요.
        </h2>
      </div>

      {/* 드롭다운 섹션 */}
      <div className="flex-1">
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full h-14 px-4 border border-gray-300 rounded-xl flex items-center justify-between text-left transition-all focus:border-groo-green-1 outline-none"
          >
            <span
              className={`text-lg font-medium ${
                selectedRegion ? "text-gray-800" : "text-gray-400"
              }`}
            >
              {selectedRegion || "시/ 도"}
            </span>
            <ChevronDown
              size={20}
              className={`text-gray-400 transition-transform ${
                isDropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {/* 드롭다운 메뉴 */}
          {isDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-64 overflow-y-auto z-10">
              {REGIONS.map((region) => (
                <button
                  key={region}
                  onClick={() => handleSelectRegion(region)}
                  className={`w-full px-4 py-3 text-left text-base hover:bg-gray-50 transition-colors ${
                    selectedRegion === region
                      ? "bg-groo-green-1/10 text-groo-green-1 font-medium"
                      : "text-gray-700"
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 하단 버튼 (여백 추가) */}
      <div className="px-2">
        <button
          onClick={handleSubmit}
          disabled={!selectedRegion}
          className={`w-full h-16 rounded-full font-bold text-[18px] transition-all border shrink-0 shadow-sm ${
            !selectedRegion
              ? "bg-gray-50 text-gray-300 border-gray-200"
              : "border-groo-green-1 text-groo-green-1 active:bg-groo-green-1 active:text-white"
          }`}
        >
          확인
        </button>
      </div>
    </div>
  );
};

export default SignupPage_4;
