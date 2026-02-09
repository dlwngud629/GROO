// 회원가입3_닉네임 입력 페이지
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Plus } from "lucide-react";
import { memberApi } from "../../../shared/api/member";
import Modal from "../../../shared/ui/Modal/Modal";
import SignupLayout from "../../../shared/ui/Layout/SignupLayout";
import Input from "../../../shared/ui/Input/Input";
import Button from "../../../shared/ui/Button/Button";

const MAX_SIGNUP_PROFILE_UPLOAD_SIZE = 15 * 1024 * 1024;
const NICKNAME_REGEX = /^[가-힣a-zA-Z0-9]{2,10}$/;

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
  const trimmedNickname = nickname.trim();
  const nicknameFormatError =
    nickname.length > 0 && !NICKNAME_REGEX.test(trimmedNickname)
      ? "닉네임은 한글/영문/숫자 2~10자로 입력해주세요."
      : "";

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (location.state && location.state.email) {
      setEmail(location.state.email);
      if (typeof location.state.nickname === "string") {
        setNickname(location.state.nickname);
      }
      if (
        typeof location.state.profileImage === "string" &&
        location.state.profileImage.length > 0
      ) {
        setProfileImage(location.state.profileImage);
        setProfileImagePreview(location.state.profileImage);
      }
      if (
        location.state.nicknameChecked === true &&
        typeof location.state.nickname === "string" &&
        location.state.nickname.trim().length > 0
      ) {
        setCheckResult("available");
      }
    } else if (!location.state?.isKakao) {
      showAlert("이메일 정보가 없습니다. 다시 시도해주세요.");
      navigate("/signup/1");
    }
  }, [location, navigate]);

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (isLoading) return;
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_SIGNUP_PROFILE_UPLOAD_SIZE) {
      showAlert("이미지 용량은 15MB 이하만 업로드할 수 있어요.");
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
    } catch (error: any) {
      if (error?.response?.status === 413) {
        showAlert("업로드 용량 제한을 초과했어요. (서버/인프라 제한을 확인해주세요)");
      } else {
        showAlert("프로필 이미지 업로드에 실패했습니다.");
      }
      setProfileImagePreview(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckNickname = async () => {
    if (!trimmedNickname) {
      showAlert("닉네임을 입력해주세요.");
      return;
    }
    if (!NICKNAME_REGEX.test(trimmedNickname)) {
      showAlert("닉네임은 한글/영문/숫자 2~10자로 입력해주세요.");
      return;
    }

    setIsChecking(true);
    try {
      const res = await memberApi.checkNickname(trimmedNickname);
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
    if (!trimmedNickname) {
      showAlert("닉네임을 입력해주세요.");
      return;
    }
    if (!NICKNAME_REGEX.test(trimmedNickname)) {
      showAlert("닉네임은 한글/영문/숫자 2~10자로 입력해주세요.");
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
        nickname: trimmedNickname,
        profileImage,
        nicknameChecked: true,
      },
    });
  };

  return (
    <SignupLayout
      step={3}
      title={<><span className="text-[#A3C68C]">닉네임</span>과<br /><span className="text-[#A3C68C]">프로필 사진</span>을 입력해주세요.</>}
      onBack={() =>
        navigate(location.state?.isKakao ? "/login" : "/signup/2", {
          state: {
            ...location.state,
            email,
            nickname: trimmedNickname,
            profileImage,
            nicknameChecked: checkResult === "available",
          },
        })
      }
      onNext={handleSubmit}
      isNextDisabled={!trimmedNickname || !!nicknameFormatError || checkResult !== "available"}
      isLoading={isLoading || isChecking}
    >
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <div className="flex flex-col items-center mb-12 animate-in fade-in zoom-in-95 duration-500">
        <input
          id="profile-image-input"
          type="file"
          accept="image/*"
          onChange={handleImageSelect}
          className="hidden"
        />
        <div className="relative group">
          <label
            htmlFor="profile-image-input"
            className="block w-36 h-36 bg-white p-2 pb-8 rounded-sm shadow-xl rotate-[-2deg] transition-transform hover:rotate-0 duration-300 cursor-pointer border border-[#EADFC8]/30"
          >
            <div className="w-full h-full bg-gray-50 overflow-hidden relative border border-[#EADFC8]/20">
              {profileImagePreview ? (
                <img src={profileImagePreview} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#EADFC8]">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
              )}
            </div>
            <div className="absolute bottom-1 left-0 right-0 text-center text-[9px] font-black text-[#A3C68C] opacity-40 tracking-widest uppercase">My Avatar</div>
          </label>
          <button 
            onClick={() => document.getElementById("profile-image-input")?.click()}
            className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#A3C68C] text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white active:scale-90 transition-transform"
          >
            <Plus size={24} strokeWidth={3} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <Input
          placeholder="나를 부를 이름을 지어주세요"
          value={nickname}
          onChange={(e) => {
            setNickname(e.target.value);
            setCheckResult("none");
          }}
          error={
            checkResult === "duplicated"
              ? "이미 사용 중인 닉네임입니다."
              : nicknameFormatError
          }
          className="text-lg"
          rightElement={
            <Button
              variant="ghost"
              size="none"
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${trimmedNickname && !nicknameFormatError ? "bg-[#E6F5EB] text-[#A3C68C]" : "bg-gray-50 text-gray-300"}`}
              onClick={handleCheckNickname}
              disabled={isChecking || !trimmedNickname || !!nicknameFormatError}
            >
              {isChecking ? "확인중" : "중복확인"}
            </Button>
          }
        />
        {checkResult === "available" && (
          <p className="text-[#A3C68C] text-[11px] ml-2 mt-1 font-black flex items-center gap-1 animate-in fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A3C68C]" />
            사용 가능한 닉네임입니다.
          </p>
        )}
      </div>
    </SignupLayout>
  );
};

export default SignupPage_3;
