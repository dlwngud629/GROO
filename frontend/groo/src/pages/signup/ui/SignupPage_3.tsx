// 회원가입3_닉네임 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { memberApi } from "../../../shared/api/member";
import Modal from "../../../shared/ui/Modal/Modal";
import SignupLayout from "../../../shared/ui/Layout/SignupLayout";
import Input from "../../../shared/ui/Input/Input";
import Button from "../../../shared/ui/Button/Button";

const SignupPage_3 = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [checkResult, setCheckResult] = useState<"none" | "available" | "duplicated">("none");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (location.state && location.state.email) {
      setEmail(location.state.email);
    } else if (!location.state?.isKakao) {
      showAlert("이메일 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
    }
  }, [location, navigate]);

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (isLoading) return;
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showAlert("파일 크기는 5MB 이하여야 합니다.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setProfileImagePreview(reader.result as string);
    reader.readAsDataURL(file);

    setIsLoading(true);
    try {
      const response = await memberApi.uploadProfileImage(file);
      if (response.code === "SUCCESS") {
        setProfileImage(response.data.url);
      }
    } catch (error) {
      showAlert("프로필 이미지 업로드에 실패했습니다.");
      setProfileImagePreview(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckNickname = async () => {
    if (!nickname.trim()) {
      showAlert("닉네임을 입력해주세요.");
      return;
    }

    setIsChecking(true);
    try {
      const res = await memberApi.checkNickname(nickname);
      if (res?.code === "SUCCESS") {
        const isDuplicated = (res.data as any)?.isDuplicated ?? false;
        setCheckResult(isDuplicated ? "duplicated" : "available");
      } else {
        showAlert(res?.message || "닉네임 확인에 실패했습니다.");
        setCheckResult("none");
      }
    } catch (error: any) {
      showAlert(error.response?.data?.message || "닉네임 확인 중 오류가 발생했습니다.");
      setCheckResult("none");
    } finally {
      setIsChecking(false);
    }
  };

  const handleSubmit = () => {
    if (isLoading || isChecking) return;
    if (!nickname.trim()) {
      showAlert("닉네임을 입력해주세요.");
      return;
    }
    if (checkResult !== "available") {
      showAlert("닉네임 중복 확인을 해주세요.");
      return;
    }

    navigate("/signup/4", {
      state: {
        ...location.state,
        email,
        nickname,
        profileImage,
      },
    });
  };

  return (
    <SignupLayout
      step={3}
      title={<><span className="text-green-500">닉네임</span>과<br /><span className="text-green-500">프로필 사진</span>을 입력해주세요.</>}
      onBack={() => navigate(location.state?.isKakao ? "/login" : "/signup/2")}
      onNext={handleSubmit}
      isNextDisabled={!nickname.trim() || checkResult !== "available"}
      isLoading={isLoading || isChecking}
    >
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <div className="flex flex-col items-center mb-10">
        <input
          id="profile-image-input"
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />
        <label
          htmlFor="profile-image-input"
          className="w-32 h-32 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center cursor-pointer overflow-hidden mb-4 shadow-inner"
        >
          {profileImagePreview ? (
            <img src={profileImagePreview} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#C0C0C0" strokeWidth="1.5">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          )}
        </label>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => document.getElementById("profile-image-input")?.click()}
        >
          프로필 사진 수정하기
        </Button>
      </div>

      <Input
        placeholder="닉네임"
        value={nickname}
        onChange={(e) => {
          setNickname(e.target.value);
          setCheckResult("none");
        }}
        error={checkResult === "duplicated" ? "이미 사용 중인 닉네임입니다." : ""}
        rightElement={
          <Button
            variant="ghost"
            size="sm"
            className="bg-gray-100 hover:bg-gray-200 text-gray-600"
            onClick={handleCheckNickname}
            disabled={isChecking || !nickname.trim()}
          >
            {isChecking ? "확인중" : "중복확인"}
          </Button>
        }
      />
      {checkResult === "available" && (
        <p className="text-green-500 text-xs ml-1 mt-1 font-bold">사용 가능한 닉네임입니다.</p>
      )}
    </SignupLayout>
  );
};

export default SignupPage_3;
