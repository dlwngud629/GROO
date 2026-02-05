import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { childApi, type ChildDetail } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import Modal from "../../../shared/ui/Modal/Modal";

const ChildEditPage = () => {
  const navigate = useNavigate();
  const { childId } = useParams<{ childId: string }>();
  const location = useLocation();
  const [childName, setChildName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<"M" | "F">("M");
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    const fetchChildInfo = async () => {
      // 'new'는 새 아기 등록 모드이므로 기존 데이터를 불러오지 않음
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

  // 프로필 이미지 업로드
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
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

    try {
      // 서버에 이미지 업로드
      const response = await memberApi.uploadProfileImage(file);
      if (response.code === "SUCCESS") {
        setProfileImageUrl(response.data.url);
      } else {
        console.error("프로필 이미지 업로드 실패:", response);
        showAlert("프로필 이미지 업로드에 실패했습니다.");
        setProfileImagePreview(null);
      }
    } catch (error) {
      console.error("프로필 이미지 업로드 실패:", error);
      showAlert("프로필 이미지 업로드에 실패했습니다.");
      setProfileImagePreview(null);
    }
  };

  const handleSave = async () => {
    if (!childName.trim()) {
      showAlert("아기 이름을 입력해주세요.");
      return;
    }

    if (!birthDate) {
      showAlert("생일을 선택해주세요.");
      return;
    }

    try {
      let response;

      // 'new'는 새 아기 등록, 그 외는 수정
      if (childId === "new") {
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
        // 로그인 후 오면 메인 페이지로, 아니면 이전 페이지로
        if (location.state?.from === "login") {
          navigate("/main/parent");
        } else {
          navigate(-1);
        }
      }
    } catch (error) {
      console.error("Failed to save child:", error);
      showAlert(
        childId === "new"
          ? "아기 등록에 실패했습니다."
          : "아기 정보 수정에 실패했습니다.",
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-nanum max-w-[450px] mx-auto">
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />
      {/* 헤더 */}
      <div className="bg-white p-5 flex items-center justify-between">
        <div className="flex items-center flex-1">
          <button onClick={() => navigate(-1)} className="mr-4 text-[#A5B68D]">
            취소
          </button>
          <h1 className="text-lg font-bold flex-1 text-center">아기 정보</h1>
        </div>
        <button onClick={handleSave} className="text-[#A5B68D] font-medium">
          완료
        </button>
      </div>

      <div className="p-5">
        {/* 프로필 사진 */}
        <div className="mb-6 flex flex-col items-center">
          <div
            className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center cursor-pointer mb-3 overflow-hidden"
            onClick={() => fileInputRef.current?.click()}
          >
            {profileImagePreview ? (
              <img
                src={profileImagePreview}
                alt="아기 프로필"
                className="w-full h-full object-cover"
              />
            ) : (
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#999"
                strokeWidth="2"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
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
            onClick={() => fileInputRef.current?.click()}
            className="text-sm text-[#A5B68D] underline"
          >
            프로필 사진 선택
          </button>
        </div>

        {/* 아기 이름 */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-2">아기 이름</label>
          <input
            type="text"
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg bg-white"
            placeholder="아기 이름을 입력하세요"
          />
        </div>

        {/* 생일 */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-2">생일</label>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg bg-white"
            placeholder="YYYY.MM.DD"
          />
        </div>

        {/* 성별 */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-2">성별</label>
          <div className="flex gap-3">
            <button
              onClick={() => setGender("M")}
              className={`flex-1 py-3 rounded-lg border-2 transition-colors ${
                gender === "M"
                  ? "border-[#A5B68D] bg-[#A5B68D]/10"
                  : "border-gray-300"
              }`}
            >
              남자
            </button>
            <button
              onClick={() => setGender("F")}
              className={`flex-1 py-3 rounded-lg border-2 transition-colors ${
                gender === "F"
                  ? "border-[#A5B68D] bg-[#A5B68D]/10"
                  : "border-gray-300"
              }`}
            >
              여자
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChildEditPage;
