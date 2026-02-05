// 회원가입6_비밀번호 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft, Eye, EyeOff } from "lucide-react";
import { memberApi, type SignupRequest } from "../../../shared/api/member";
import Modal from "../../../shared/ui/Modal/Modal";

const SignupPage_6 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [region, setRegion] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<"M" | "F">("M");

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirm, setShowPasswordConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 모달 관련 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    // SignupPage_5에서 전달한 정보를 가져옴
    if (location.state) {
      setEmail(location.state.email || "");
      setNickname(location.state.nickname || "");
      setProfileImage(location.state.profileImage || null);
      setRegion(location.state.region || "");
      setBirthDate(location.state.birthDate || "");
      setGender(location.state.gender || "M");
    } else {
      // 정보가 없으면 다시 1단계로 이동
      showAlert("회원가입 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
    }
  }, [location, navigate]);

  // 비밀번호 일치 여부 확인
  const isPasswordMatch =
    password && passwordConfirm && password === passwordConfirm;

  /** 회원가입 하기 버튼 핸들러 */
  const handleSignup = async () => {
    if (isLoading) return; // 연타 방지

    // 카카오 로그인 여부 확인
    const isKakao = location.state?.isKakao;

    if (!isKakao) {
      if (!isPasswordMatch) {
        showAlert("비밀번호가 일치하지 않습니다.");
        return;
      }
    }

    setIsLoading(true);

    try {
      if (isKakao) {
        // [카카오 회원가입]
        const signupData = {
          email,
          nickname,
          birthDate,
          gender,
          region,
          city: region,
          profileImageUrl: profileImage || null,
          providerId: location.state.providerId,
        };

        const res = await memberApi.signupWithKakao(signupData);

        if (res?.code === "SUCCESS") {
          // [로그인 연동] 가입 성공 시 서버에서 토큰을 준다면 저장
          if (res.data.accessToken) {
            localStorage.setItem("refreshToken", res.data.refreshToken);
          }
          navigate("/signup/finish", { state: { isKakao: true } });
        } else {
          showAlert(res?.message || "회원가입에 실패했습니다.");
        }
      } else {
        // [일반 회원가입]
        const signupData: SignupRequest = {
          email,
          password,
          nickname,
          birthDate,
          gender,
          region,
          city: region,
          profileImageUrl: profileImage || null,
        };

        const res = await memberApi.signup(signupData);

        if (res?.code === "SUCCESS") {
          // [로그인 연동] 가입 성공 시 토큰 저장
          if (res.data.accessToken) {
            localStorage.setItem("refreshToken", res.data.refreshToken);
          }
          navigate("/signup/finish", { state: { isKakao: false } });
        } else {
          showAlert(res?.message || "회원가입에 실패했습니다.");
        }
      }
    } catch (error: any) {
      console.error("회원가입 오류:", error);
      showAlert(
        error.response?.data?.message || "회원가입 중 오류가 발생했습니다.",
      );
    } finally {
      setIsLoading(false);
    }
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
          {location.state?.isKakao ? (
            <>
              <span className="text-groo-green-1">가입</span>을 완료하세요.
            </>
          ) : (
            <>
              <span className="text-groo-green-1">비밀번호</span>를 입력하세요.
            </>
          )}
        </h2>
      </div>

      {/* 비밀번호 입력 섹션 (카카오가 아닐 때만 표시) */}
      {!location.state?.isKakao && (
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
      )}

      {/* 카카오 회원가입일 때는 간단한 안내 메시지 */}
      {location.state?.isKakao && (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-600 text-center">
            카카오 계정으로 간편하게
            <br />
            회원가입을 완료할 수 있습니다.
          </p>
        </div>
      )}

      {/* 하단 버튼 (여백 추가) */}
      <div className="px-2">
        <button
          onClick={handleSignup}
          disabled={(!location.state?.isKakao && !isPasswordMatch) || isLoading}
          className={`w-full h-16 rounded-full font-bold text-[18px] transition-all border shrink-0 shadow-sm ${
            (!location.state?.isKakao && !isPasswordMatch) || isLoading
              ? "bg-gray-50 text-gray-300 border-gray-200"
              : "border-groo-green-1 text-groo-green-1 active:bg-groo-green-1 active:text-white"
          }`}
        >
          {isLoading ? "가입 중..." : "회원가입 하기"}
        </button>
      </div>
    </div>
  );
};

export default SignupPage_6;
