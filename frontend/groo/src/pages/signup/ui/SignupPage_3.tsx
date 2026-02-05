// 회원가입3_닉네임 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { memberApi } from "../../../shared/api/member";
import Modal from "../../../shared/ui/Modal/Modal";

const SignupPage_3 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [checkResult, setCheckResult] = useState<
    "none" | "available" | "duplicated"
  >("none");
  const [profileImage, setProfileImage] = useState<string | null>(null); // 서버 URL
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(
    null,
  ); // 미리보기용

  // 모달 관련 상태
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    // SignupPage_2 또는 카카오 로그인에서 전달한 이메일 정보를 가져옴
    if (location.state && location.state.email) {
      setEmail(location.state.email);
    } else {
      // 이메일 정보가 없으면 카카오 로그인이 아니면 1단계로 이동
      if (!location.state?.isKakao) {
        showAlert("이메일 정보가 없습니다. 다시 시도해주세요.");
        navigate("/signup/1");
      }
    }
  }, [location, navigate]);

  /** 프로필 사진 선택 핸들러 */
  const handleImageSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (isLoading) return;

    const file = event.target.files?.[0];
    if (!file) return;

    // 파일 크기 체크 (5MB)
    if (file.size > 5 * 1024 * 1024) {
      showAlert("파일 크기는 5MB 이하여야 합니다.");
      return;
    }

    // 이미지 파일 체크
    if (!file.type.startsWith("image/")) {
      showAlert("이미지 파일만 업로드 가능합니다.");
      return;
    }

    // 미리보기 생성
    const reader = new FileReader();
    reader.onloadend = () => {
      setProfileImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    setIsLoading(true);
    try {
      // 서버에 이미지 업로드
      const response = await memberApi.uploadProfileImage(file);
      if (response.code === "SUCCESS") {
        // 서버에서 받은 URL을 저장
        setProfileImage(response.data.url);
        console.log("Profile image uploaded:", response.data.url);
      }
    } catch (error) {
      console.error("프로필 이미지 업로드 실패:", error);
      showAlert("프로필 이미지 업로드에 실패했습니다.");
      setProfileImagePreview(null); // 실패 시 미리보기도 제거
    } finally {
      setIsLoading(false);
    }
  };

  /** 닉네임 중복 확인 핸들러 */
  const handleCheckNickname = async () => {
    if (!nickname.trim()) {
      alert("닉네임을 입력해주세요.");
      return;
    }

    setIsChecking(true);
    try {
      const res = await memberApi.checkNickname(nickname);

      if (res?.code === "SUCCESS") {
        // API 응답의 isDuplicated 값에 따라 처리
        // data가 빈 객체면 사용 가능으로 간주 (백엔드 로직에 따라)
        const isDuplicated = (res.data as any)?.isDuplicated ?? false;
        if (isDuplicated) {
          setCheckResult("duplicated");
        } else {
          setCheckResult("available");
        }
      } else {
        showAlert(res?.message || "닉네임 확인에 실패했습니다.");
        setCheckResult("none");
      }
    } catch (error: any) {
      console.error("닉네임 중복 확인 오류:", error);
      // 400 에러인 경우 (잘못된 닉네임 형식)
      if (error.response?.status === 400) {
        showAlert(error.response?.data?.message || "잘못된 닉네임 형식입니다.");
        setCheckResult("none");
      } else {
        showAlert("닉네임 확인 중 오류가 발생했습니다.");
        setCheckResult("none");
      }
    } finally {
      setIsChecking(false);
    }
  };

  /** 확인 버튼 핸들러 */
  const handleSubmit = () => {
    if (isLoading || isChecking) return;

    // [임시] 닉네임만 입력하면 넘어갈 수 있게 함
    if (!nickname.trim()) {
      showAlert("닉네임을 입력해주세요.");
      return;
    }

    // 닉네임 중복 확인 필수 체크
    if (checkResult !== "available") {
      showAlert("닉네임 중복 확인을 해주세요.");
      return;
    }

    // 다음 단계로 이동 (닉네임과 이메일 정보 전달)
    navigate("/signup/4", {
      state: {
        email,
        nickname,
        profileImage,
        // 카카오 관련 정보 유지
        providerId: location.state?.providerId,
        isKakao: location.state?.isKakao,
        kakaoAccessToken: location.state?.kakaoAccessToken,
      },
    });
  };

  /** 뒤로가기 버튼 핸들러 */
  const handleBack = () => {
    if (location.state?.isKakao) {
      navigate("/login"); // 카카오 가입 중 뒤로가면 로그인 선택지로
    } else {
      navigate("/signup/2");
    }
  };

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
          onClick={handleBack}
          className="w-10 h-10 flex items-center justify-center bg-groo-green-1/20 rounded-full text-groo-green-1"
        >
          <ChevronLeft size={24} />
        </button>
        <span className="text-gray-400 font-medium text-[18px]">3 / 6</span>
      </header>

      {/* 타이틀 섹션 */}
      <div className="mb-8">
        <h2 className="text-[26px] font-bold leading-tight text-gray-800">
          <span className="text-groo-green-1">닉네임</span>과
          <br />
          <span className="text-groo-green-1">프로필 사진</span>을 입력해주세요.
        </h2>
      </div>

      {/* 프로필 사진 섹션 */}
      <div className="flex flex-col items-center mb-8">
        <input
          id="profile-image-input"
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />
        <label
          htmlFor="profile-image-input"
          className="w-32 h-32 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center cursor-pointer overflow-hidden mb-4"
        >
          {profileImagePreview ? (
            <img
              src={profileImagePreview}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <svg
              width="64"
              height="64"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#C0C0C0"
              strokeWidth="1.5"
            >
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          )}
        </label>
        <button
          onClick={() =>
            document.getElementById("profile-image-input")?.click()
          }
          className="px-6 py-2 bg-groo-green-1/20 text-groo-green-1 rounded-full font-medium text-sm"
        >
          프로필 사진 수정하기
        </button>
      </div>

      {/* 닉네임 입력 섹션 */}
      <div className="flex-1">
        <div className="flex flex-col gap-4">
          <div className="relative">
            <input
              type="text"
              placeholder="닉네임"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setCheckResult("none"); // 닉네임이 변경되면 확인 결과 초기화
              }}
              className="w-full h-14 px-4 pr-24 border border-gray-300 rounded-xl focus:border-groo-green-1 outline-none transition-all text-left text-lg font-medium"
            />
            <button
              onClick={handleCheckNickname}
              disabled={isChecking || !nickname.trim()}
              className={`absolute right-3 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                isChecking || !nickname.trim()
                  ? "bg-gray-100 text-gray-400"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {isChecking ? "확인중..." : "중복확인"}
            </button>
          </div>

          {/* 상태 메시지 */}
          <div className="flex justify-start min-h-[20px]">
            {checkResult === "available" && (
              <span className="text-groo-green-1 text-sm">
                사용 가능한 닉네임입니다.
              </span>
            )}
            {checkResult === "duplicated" && (
              <span className="text-red-500 text-sm">
                이미 사용 중인 닉네임입니다.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 하단 버튼 (여백 추가) */}
      <div className="px-2">
        <button
          onClick={handleSubmit}
          disabled={!nickname.trim() || isLoading || isChecking} // [임시] 닉네임만 입력하면 활성화
          className={`w-full h-16 rounded-full font-bold text-[18px] transition-all border shrink-0 shadow-sm ${
            !nickname.trim() || isLoading || isChecking // [임시] 실제로는 checkResult !== "available" 체크
              ? "bg-gray-50 text-gray-300 border-gray-200"
              : "border-groo-green-1 text-groo-green-1 active:bg-groo-green-1 active:text-white"
          }`}
        >
          {isLoading ? "처리 중..." : "확인"}
        </button>
      </div>
    </div>
  );
};

export default SignupPage_3;
