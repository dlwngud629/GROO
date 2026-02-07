import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { childApi } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { clearChildOnboardingPending } from "../../../shared/lib/onboarding";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";
import Input from "../../../shared/ui/Input/Input";

const MAX_CHILD_PROFILE_UPLOAD_SIZE = 15 * 1024 * 1024;

const ChildEditPage = () => {
  const navigate = useNavigate();
  const { childId } = useParams<{ childId: string }>();
  const location = useLocation();
  const [childName, setChildName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<"M" | "F">("M");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const isNewChild = childId === "new";
  const isOnboardingFlow = isNewChild && location.state?.from === "onboarding";

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/profile/children", { replace: true });
  };

  const handleSkipRegistration = () => {
    clearChildOnboardingPending();
    navigate("/main/parent", { replace: true });
  };

  useEffect(() => {
    const fetchChildInfo = async () => {
      if (!childId || childId === "new") return;
      try {
        const response = await childApi.getChild(Number(childId));
        if (response.code === "SUCCESS") {
          setChildName(response.data.nickname);
          setBirthDate(response.data.birthDate);
          setGender(response.data.gender);
          setProfileImageUrl(response.data.profileImageUrl);
          setProfileImagePreview(response.data.profileImageUrl);
        }
      } catch (error) {
        console.error("Failed to fetch child info:", error);
      }
    };
    fetchChildInfo();
  }, [childId]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isLoading) return;

    if (file.size > MAX_CHILD_PROFILE_UPLOAD_SIZE) {
      showAlert("이미지 용량은 15MB 이하만 업로드할 수 있어요.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      showAlert("이미지 파일만 업로드 가능합니다.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setProfileImagePreview(reader.result as string);
    reader.readAsDataURL(file);

    setIsLoading(true);
    try {
      const response = await memberApi.uploadProfileImage(file);
      if (response.code === "SUCCESS") {
        setProfileImageUrl(response.data.url);
      } else {
        showAlert("프로필 이미지 업로드에 실패했습니다.");
        setProfileImagePreview(null);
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

  const handleSave = async () => {
    if (!childName.trim() || !birthDate || isLoading) return;

    setIsLoading(true);
    try {
      let response;
      if (isNewChild) {
        response = await childApi.createChild({
          nickname: childName,
          birthDate,
          gender,
          profileImageUrl,
        });
      } else {
        response = await childApi.updateChild(Number(childId), {
          nickname: childName,
          birthDate,
          gender,
          profileImageUrl,
        });
      }

      if (response.code === "SUCCESS") {
        if (isNewChild) {
          clearChildOnboardingPending();
        }
        if (location.state?.from === "login" || location.state?.from === "onboarding") {
          navigate("/main/parent");
        } else {
          handleBack();
        }
      }
    } catch (error) {
      showAlert(childId === "new" ? "아기 등록에 실패했습니다." : "아기 정보 수정에 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white font-nanum max-w-[450px] mx-auto flex flex-col">
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />
      {/* 헤더 */}
      <div className="p-5 flex items-center justify-between border-b border-gray-50 shrink-0 h-[60px]">
        <button
          type="button"
          onClick={isOnboardingFlow ? handleSkipRegistration : handleBack}
          className="text-gray-400 font-medium hover:text-gray-600"
          disabled={isLoading}
          aria-label={isOnboardingFlow ? "나중에 등록하기" : "뒤로가기"}
        >
          {isOnboardingFlow ? "나중에 등록하기" : "취소"}
        </button>
        <h1 className="text-lg font-bold text-[#50483d]">아기 정보</h1>
        <Button 
          variant="ghost" 
          size="none" 
          onClick={handleSave} 
          isLoading={isLoading}
          disabled={!childName || !birthDate}
          className={`font-bold ${childName && birthDate ? "text-[#95B48A]" : "text-gray-300"}`}
        >
          완료
        </Button>
      </div>

      <div className="flex-1 p-6 overflow-y-auto">
        {isOnboardingFlow && (
          <div className="mb-6 rounded-2xl bg-[#F9F5F0] px-4 py-3 text-[13px] font-semibold text-[#8B7E74]">
            지금은 아이를 등록하지 않아도 괜찮아요. 나중에 마이페이지에서 등록할 수 있어요.
          </div>
        )}
        {/* 프로필 사진 */}
        <div className="mb-10 flex flex-col items-center">
          <div
            className="w-28 h-28 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center cursor-pointer mb-4 overflow-hidden shadow-inner active:scale-95 transition-transform"
            onClick={() => !isLoading && fileInputRef.current?.click()}
          >
            {profileImagePreview ? (
              <img src={profileImagePreview} alt="아기 프로필" className="w-full h-full object-cover" />
            ) : (
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#CCC" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => !isLoading && fileInputRef.current?.click()}
            className="text-sm text-[#95B48A] font-bold underline decoration-2 underline-offset-4"
            disabled={isLoading}
          >
            프로필 사진 선택
          </button>
        </div>

        <div className="space-y-8">
          <Input
            label="아기 이름"
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            placeholder="아기 이름을 입력하세요"
            disabled={isLoading}
          />

          <Input
            label="생일"
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            disabled={isLoading}
          />

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-700 ml-1">성별</label>
            <div className="flex gap-3">
              {['M', 'F'].map((g) => (
                <button
                  key={g}
                  onClick={() => !isLoading && setGender(g as "M" | "F")}
                  disabled={isLoading}
                  className={`flex-1 py-3.5 rounded-xl border-2 font-bold transition-all ${
                    gender === g
                      ? "border-[#95B48A] bg-[#95B48A]/10 text-[#95B48A]"
                      : "border-gray-100 text-gray-300 hover:border-gray-200"
                  }`}
                >
                  {g === "M" ? "남자" : "여자"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChildEditPage;

