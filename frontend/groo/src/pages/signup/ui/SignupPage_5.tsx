// 회원가입5_생년월일&성별 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import Modal from "../../../shared/ui/Modal/Modal";

const SignupPage_5 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [region, setRegion] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // 모달 관련 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");
  const [gender, setGender] = useState<"M" | "F" | "">("");

  useEffect(() => {
    // SignupPage_4에서 전달한 정보를 가져옴
    if (location.state) {
      setEmail(location.state.email || "");
      setNickname(location.state.nickname || "");
      setProfileImage(location.state.profileImage || null);
      setRegion(location.state.region || "");
    } else {
      // 정보가 없으면 다시 1단계로 이동
      showAlert("회원가입 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
    }
  }, [location, navigate]);

  // 년도 옵션 생성 (현재 년도부터 100년 전까지)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);

  // 월 옵션 생성 (1~12)
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  // 일 옵션 생성 (1~31)
  const days = Array.from({ length: 31 }, (_, i) => i + 1);

  /** 확인 버튼 핸들러 */
  const handleSubmit = () => {
    if (isLoading) return;

    if (!year || !month || !day || !gender) {
      showAlert("생년월일과 성별을 모두 입력해주세요.");
      return;
    }

    setIsLoading(true);

    // 생년월일 포맷: YYYY-MM-DD
    const birthDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    // 다음 단계로 이동 (모든 정보 전달)
    navigate("/signup/6", {
      state: {
        email,
        nickname,
        profileImage,
        region,
        birthDate,
        gender,
        // 카카오 관련 정보 유지
        providerId: location.state?.providerId,
        isKakao: location.state?.isKakao,
        kakaoAccessToken: location.state?.kakaoAccessToken,
      },
    });
  };

  const isFormValid = year && month && day && gender;

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto font-nanum overflow-y-hidden">
      <Modal 
        isOpen={isModalOpen} 
        message={modalMessage} 
        onClose={() => setIsModalOpen(false)} 
      />
      {/* 헤더: 뒤로가기 및 단계 표시 */}
      <header className="flex justify-between items-center mb-10">
        <button
          onClick={() => navigate("/signup/4")}
          className="w-10 h-10 flex items-center justify-center bg-groo-green-1/20 rounded-full text-groo-green-1"
        >
          <ChevronLeft size={24} />
        </button>
        <span className="text-gray-400 font-medium text-[18px]">5 / 6</span>
      </header>

      {/* 타이틀 섹션 */}
      <div className="mb-12">
        <h2 className="text-[26px] font-bold leading-tight text-gray-800">
          <span className="text-groo-green-1">생년월일</span>을 입력하세요.
        </h2>
      </div>

      {/* 생년월일 입력 섹션 */}
      <div className="mb-8">
        <div className="flex gap-3">
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="flex-1 h-14 px-4 pr-8 border border-gray-300 rounded-xl focus:border-groo-green-1 outline-none text-lg font-medium bg-white appearance-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 8px center",
              backgroundSize: "20px",
            }}
          >
            <option value="">년</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="flex-1 h-14 px-4 pr-8 border border-gray-300 rounded-xl focus:border-groo-green-1 outline-none text-lg font-medium bg-white appearance-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 8px center",
              backgroundSize: "20px",
            }}
          >
            <option value="">월</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="flex-1 h-14 px-4 pr-8 border border-gray-300 rounded-xl focus:border-groo-green-1 outline-none text-lg font-medium bg-white appearance-none"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 8px center",
              backgroundSize: "20px",
            }}
          >
            <option value="">일</option>
            {days.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 성별 선택 섹션 */}
      <div className="mb-12">
        <h2 className="text-[26px] font-bold leading-tight text-gray-800 mb-6">
          <span className="text-groo-green-1">성별</span>을 입력하세요.
        </h2>

        <div className="flex gap-4">
          <label
            className={`flex-1 h-14 flex items-center justify-center border-2 rounded-xl cursor-pointer transition-all ${
              gender === "M"
                ? "border-groo-green-1 bg-groo-green-1/10 text-groo-green-1 font-bold"
                : "border-gray-300 text-gray-600"
            }`}
          >
            <input
              type="radio"
              name="gender"
              value="M"
              checked={gender === "M"}
              onChange={(e) => setGender(e.target.value as "M")}
              className="hidden"
            />
            <span className="text-lg">남</span>
          </label>

          <label
            className={`flex-1 h-14 flex items-center justify-center border-2 rounded-xl cursor-pointer transition-all ${
              gender === "F"
                ? "border-groo-green-1 bg-groo-green-1/10 text-groo-green-1 font-bold"
                : "border-gray-300 text-gray-600"
            }`}
          >
            <input
              type="radio"
              name="gender"
              value="F"
              checked={gender === "F"}
              onChange={(e) => setGender(e.target.value as "F")}
              className="hidden"
            />
            <span className="text-lg">여</span>
          </label>
        </div>
      </div>

      {/* 하단 버튼 (여백 추가) */}
      <div className="px-2">
        <button
          onClick={handleSubmit}
          disabled={!isFormValid || isLoading}
          className={`w-full h-16 rounded-full font-bold text-[18px] transition-all border shrink-0 shadow-sm ${
            !isFormValid || isLoading
              ? "bg-gray-50 text-gray-300 border-gray-200"
              : "border-groo-green-1 text-groo-green-1 active:bg-groo-green-1 active:text-white"
          }`}
        >
          {isLoading ? "확인 중..." : "확인"}
        </button>
      </div>
    </div>
  );
};

export default SignupPage_5;
