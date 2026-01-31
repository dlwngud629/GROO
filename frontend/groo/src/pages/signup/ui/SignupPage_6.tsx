// 회원가입6_비밀번호 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { memberApi, type SignupRequest } from "../../../shared/api/member";

const SignupPage_6 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [region, setRegion] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE">("MALE");

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // SignupPage_5에서 전달한 정보를 가져옴
    if (location.state) {
      setEmail(location.state.email || "");
      setNickname(location.state.nickname || "");
      setProfileImage(location.state.profileImage || null);
      setRegion(location.state.region || "");
      setBirthDate(location.state.birthDate || "");
      setGender(location.state.gender || "MALE");
    } else {
      // 정보가 없으면 다시 1단계로 이동
      alert("회원가입 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
    }
  }, [location, navigate]);

  // 비밀번호 일치 여부 확인
  const isPasswordMatch =
    password && passwordConfirm && password === passwordConfirm;

  /** 회원가입 하기 버튼 핸들러 */
  const handleSignup = async () => {
    if (!isPasswordMatch) {
      alert("비밀번호가 일치하지 않습니다.");
      return;
    }

    setIsLoading(true);

    // [임시] 테스트용 - 바로 완료 페이지로 이동
    setTimeout(() => {
      navigate("/signup/finish");
      setIsLoading(false);
    }, 500);
    return;

    // 실제 회원가입 API 호출 (나중에 활성화)
    /*
    try {
      const signupData: SignupRequest = {
        email,
        password,
        nickname,
        birthDate, // YYYY-MM-DD
        gender,
        region,
        city: "", // 현재는 비어있음 (추후 추가 가능)
        profileImageUrl: profileImage || null,
      };

      const res = await memberApi.signup(signupData);

      if (res.code === "SUCCESS") {
        alert("회원가입이 완료되었습니다!");
        navigate("/signup/finish");
      } else {
        alert(res.message || "회원가입에 실패했습니다.");
      }
    } catch (error: any) {
      console.error("회원가입 오류:", error);
      alert(
        error.response?.data?.message || "회원가입 중 오류가 발생했습니다.",
      );
    } finally {
      setIsLoading(false);
    }
    */
  };

  return (
    <div className="flex flex-col h-screen p-8 bg-white max-w-[450px] mx-auto font-nanum overflow-y-hidden">
      {/* 헤더: 뒤로가기 및 단계 표시 */}
      <header className="flex justify-between items-center mb-10">
        <button
          onClick={() => navigate("/signup/5")}
          className="w-10 h-10 flex items-center justify-center bg-groo-green-1/20 rounded-full text-groo-green-1"
        >
          <ChevronLeft size={24} />
        </button>
        <span className="text-gray-400 font-medium text-[18px]">6 / 6</span>
      </header>

      {/* 타이틀 섹션 */}
      <div className="mb-12">
        <h2 className="text-[26px] font-bold leading-tight text-gray-800">
          <span className="text-groo-green-1">비밀번호</span>를 입력하세요.
        </h2>
      </div>

      {/* 비밀번호 입력 섹션 */}
      <div className="flex-1">
        <div className="flex flex-col gap-6">
          {/* 비밀번호 입력 */}
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="비밀번호"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 px-4 pr-12 border border-gray-300 rounded-xl focus:border-groo-green-1 outline-none text-lg text-gray-800 font-sans"
              style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* 비밀번호 확인 입력 */}
          <div className="relative">
            <input
              type={showPasswordConfirm ? "text" : "password"}
              placeholder="비밀번호 확인"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              className="w-full h-14 px-4 pr-12 border border-gray-300 rounded-xl focus:border-groo-green-1 outline-none text-lg text-gray-800 font-sans"
              style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
            />
            <button
              type="button"
              onClick={() => setShowPasswordConfirm(!showPasswordConfirm)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              {showPasswordConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          {/* 비밀번호 일치 메시지 */}
          <div className="flex justify-center min-h-[20px]">
            {isPasswordMatch && (
              <span className="text-gray-400 text-sm">
                비밀번호가 일치합니다.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 하단 버튼 */}
      <button
        onClick={handleSignup}
        disabled={!isPasswordMatch || isLoading}
        className={`w-full h-16 rounded-full font-bold text-[18px] transition-all border shrink-0 ${
          !isPasswordMatch || isLoading
            ? "bg-gray-50 text-gray-300 border-gray-200"
            : "border-groo-green-1 text-groo-green-1 active:bg-groo-green-1 active:text-white"
        }`}
      >
        {isLoading ? "가입 중..." : "회원가입 하기"}
      </button>
    </div>
  );
};

export default SignupPage_6;
