// 회원가입5_생년월일&성별 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Modal from "../../../shared/ui/Modal/Modal";
import SignupLayout from "../../../shared/ui/Layout/SignupLayout";
import Select from "../../../shared/ui/Input/Select";

const SignupPage_5 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);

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
    if (!location.state) {
      showAlert("회원가입 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
      return;
    }

    if (typeof location.state.birthDate === "string") {
      const [savedYear, savedMonth, savedDay] = location.state.birthDate.split("-");
      if (savedYear) setYear(String(Number(savedYear)));
      if (savedMonth) setMonth(String(Number(savedMonth)));
      if (savedDay) setDay(String(Number(savedDay)));
    }

    if (location.state.gender === "M" || location.state.gender === "F") {
      setGender(location.state.gender);
    }
  }, [location, navigate]);

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 100 }, (_, i) => ({ value: String(currentYear - i), label: `${currentYear - i}년` }));
  const monthOptions = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: `${i + 1}월` }));
  const dayOptions = Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: `${i + 1}일` }));

  const handleSubmit = () => {
    if (isLoading) return;
    if (!year || !month || !day || !gender) {
      showAlert("생년월일과 성별을 모두 입력해주세요.");
      return;
    }

    setIsLoading(true);
    const birthDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    navigate("/signup/6", {
      state: {
        ...location.state,
        birthDate,
        gender,
      },
    });
  };

  const isFormValid = year && month && day && gender;
  const currentBirthDate =
    year && month && day
      ? `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`
      : location.state?.birthDate;

  return (
    <SignupLayout
      step={5}
      title={<><span className="text-[#A3C68C]">생년월일</span>과<br /><span className="text-[#A3C68C]">성별</span>을 알려주세요.</>}
      onBack={() =>
        navigate("/signup/4", {
          state: {
            ...location.state,
            birthDate: currentBirthDate,
            gender: gender || location.state?.gender,
          },
        })
      }
      onNext={handleSubmit}
      isNextDisabled={!isFormValid}
      isLoading={isLoading}
    >
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <div className="space-y-4">
          <label className="text-[11px] font-black text-[#A3C68C] uppercase tracking-[0.2em] mb-3 ml-1 opacity-70">생년월일</label>
          <div className="flex gap-2">
            <Select options={yearOptions} value={year} onChange={(e) => setYear(e.target.value)} containerClassName="flex-[1.5]" className="font-bold" />
            <Select options={monthOptions} value={month} onChange={(e) => setMonth(e.target.value)} containerClassName="flex-1" className="font-bold" />
            <Select options={dayOptions} value={day} onChange={(e) => setDay(e.target.value)} containerClassName="flex-1" className="font-bold" />
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-[11px] font-black text-[#A3C68C] uppercase tracking-[0.2em] mb-3 ml-1 opacity-70">성별</label>
          <div className="flex gap-4">
            {["M", "F"].map((g) => (
              <label
                key={g}
                className={`flex-1 h-[64px] flex items-center justify-center border-2 rounded-[24px] cursor-pointer transition-all duration-300 ${
                  gender === g
                    ? "border-[#A3C68C] bg-[#E6F5EB] text-[#A3C68C] shadow-md shadow-[#A3C68C]/10 scale-[1.02]"
                    : "border-gray-100 bg-white text-gray-300 opacity-60"
                }`}
              >
                <input
                  type="radio"
                  name="gender"
                  value={g}
                  checked={gender === g}
                  onChange={(e) => setGender(e.target.value as "M" | "F")}
                  className="hidden"
                />
                <span className="text-base font-black uppercase tracking-widest">{g === "M" ? "남" : "여"}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </SignupLayout>
  );
};

export default SignupPage_5;
