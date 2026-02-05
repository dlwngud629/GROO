import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
import Modal from "../../../shared/ui/Modal/Modal";

const ParentMainPage = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();

  const [children, setChildren] = useState<ChildData[]>([]);
  const [selectedChild, setSelectedChild] = useState<ChildData | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 자녀 목록 조회 (GET /api/v1/children)
        const childRes = await childApi.getChildren();
        if (childRes.code === "SUCCESS") {
          setChildren(childRes.data);
          if (childRes.data.length > 0) {
            setSelectedChild(childRes.data[0]);
          }
        }

        // 내 상세 정보 조회 (GET /api/v1/members/me) - 마일리지 등 포함
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          console.log("ParentMainPage - User data:", memberRes.data);
          console.log(
            "ParentMainPage - Profile Image URL:",
            memberRes.data.profileImageUrl,
          );
          setUser(memberRes.data);
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
        // 토큰 만료 등의 에러 처리는 api interceptor에서 수행됨
      }
    };
    fetchData();
  }, [setUser]);

  // 나이 계산 함수
  const calculateAge = (birthDate: string) => {
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // 오늘 날짜 정보 가져오기
  const today = new Date();
  const monthNames = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];
  const currentMonth = monthNames[today.getMonth()];
  const currentDay = today.getDate();

  const handleChildSelect = (child: ChildData) => {
    setSelectedChild(child);
    setIsDropdownOpen(false);
    setUploadedImage(null); // 자녀 변경 시 업로드 이미지 초기화
  };

  const handlePhotoSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!selectedChild) {
      showAlert("자녀를 선택해주세요.");
      return;
    }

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

    // 로컬 미리보기 생성
    const previewUrl = URL.createObjectURL(file);
    setUploadedImage(previewUrl);

    try {
      // S3에 파일 업로드
      console.log("Uploading file to S3...");
      const uploadResponse = await memberApi.uploadProfileImage(file);
      console.log("Upload response:", uploadResponse);

      if (uploadResponse.code === "SUCCESS") {
        const newImageUrl = uploadResponse.data.url;
        console.log("Uploaded image URL:", newImageUrl);

        // 자녀 정보 업데이트
        console.log(
          "Updating child profile with childId:",
          selectedChild.childId,
        );
        const updateResponse = await childApi.updateChild(
          selectedChild.childId,
          {
            profileImageUrl: newImageUrl,
          },
        );
        console.log("Update response:", updateResponse);

        if (updateResponse.code === "SUCCESS") {
          // 자녀 목록 다시 조회하여 상태 업데이트
          const childRes = await childApi.getChildren();
          if (childRes.code === "SUCCESS") {
            setChildren(childRes.data);
            const updatedChild = childRes.data.find(
              (c) => c.childId === selectedChild.childId,
            );
            if (updatedChild) {
              setSelectedChild(updatedChild);
            }
          }
          setUploadedImage(null); // 미리보기 초기화 (실제 URL 사용)
          showAlert("사진이 업로드되었습니다.");
        } else {
          throw new Error(
            `Update failed: ${updateResponse.message || "Unknown error"}`,
          );
        }
      } else {
        throw new Error(
          `Upload failed: ${uploadResponse.message || "Unknown error"}`,
        );
      }
    } catch (error: any) {
      console.error("Failed to upload child photo:", error);
      console.error("Error details:", error.response?.data);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "사진 업로드에 실패했습니다.";
      showAlert(`사진 업로드 실패: ${errorMessage}`);
      setUploadedImage(null); // 실패 시 미리보기 제거
    }
  };

  return (
    <>
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />
      <div className="bg-white h-full overflow-hidden px-5 pb-0 font-nanum w-full max-w-[450px] mx-auto relative box-border flex flex-col">
        {/* 상단 헤더 */}
        <div className="flex items-center justify-between mt-5 mb-9 h-[50px] relative flex-shrink-0">
          <div
            className="flex flex-col items-center justify-center cursor-pointer gap-0.5 h-full"
            onClick={() =>
              navigate("/main/children", {
                state: { selectedChildId: selectedChild?.childId },
              })
            }
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5D5A54"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M9 7a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"></path>
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            </svg>
            <span className="text-[10px] font-bold text-[#5D5A54] leading-none">
              아이모드
            </span>
          </div>
          <img
            src="/Logo_groo.png"
            alt="Groo"
            className="h-[35px] object-contain block absolute left-1/2 -translate-x-1/2"
          />
          <div
            className="flex items-center justify-center h-full cursor-pointer"
            onClick={() =>
              navigate("/profile", {
                state: { selectedChildId: selectedChild?.childId },
              })
            }
          >
            <span className="text-sm font-bold text-[#6B9672] mr-2">
              {user?.mileage != null ? user.mileage : 0} M
            </span>
            <div className="w-[35px] h-[35px] rounded-full bg-[#E8F3E8] flex items-center justify-center text-xl">
              {user?.profileImageUrl ? (
                <img
                  src={user.profileImageUrl}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#5D5A54"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
              )}
            </div>
          </div>
        </div>

        {/* 아이 선택 및 날짜 영역 */}
        <div className="flex items-center justify-center gap-5 py-2.5 mb-5 relative flex-shrink-0">
          <div className="bg-[#52C41A20] rounded-[22px_22px_6px_22px] w-[72px] h-[72px] flex flex-col items-center justify-center flex-shrink-0 shadow-sm">
            <div className="text-xs font-bold text-[#6B9672]">
              {currentMonth}
            </div>
            <div className="text-2xl font-bold text-[#5C8563]">
              {currentDay}
            </div>
          </div>

          <div className="relative cursor-pointer">
            <div
              className="flex items-center gap-3"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <div className="flex flex-col items-center">
                <span className="text-[34px] font-bold text-[#6B9672]">
                  {selectedChild ? selectedChild.nickname : "아이 선택"}
                </span>
                <div className="h-1 bg-[#52C41A80] rounded-full mt-1.5 w-[240px]"></div>
              </div>
              <button className="text-sm text-[#5C8563]">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#4A4A4A"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path
                    d={isDropdownOpen ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"}
                  />
                </svg>
              </button>
            </div>

            {isDropdownOpen && (
              <div className="absolute top-full left-0 w-full bg-[#F5F9F5] rounded-[10px] shadow-lg z-[100] mt-1.5 overflow-hidden">
                {children.map((child) => (
                  <div
                    key={child.childId}
                    className="p-3 text-lg text-center border-b border-[#E8F3E8] text-[#5C8563] transition-colors hover:bg-[#E8F3E8]"
                    onClick={() => handleChildSelect(child)}
                  >
                    {child.nickname}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 날짜 배지와 대칭을 맞추기 위한 빈 공간 (중앙 정렬용) */}
          <div className="w-[60px]"></div>
        </div>

        {/* 사진 업로드 입력 (숨김) */}
        <input
          id="child-photo-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handlePhotoSelect}
        />

        {/* 캐릭터 영역 */}
        <div className="flex justify-center items-center mb-2.5 flex-1 min-h-0 overflow-hidden w-full">
          <div className="w-[min(280px,85vw,45vh)] max-w-full max-h-[45vh] h-auto aspect-square bg-[#F0F8F0] rounded-full flex items-center justify-center">
            {uploadedImage ? (
              <label
                htmlFor="child-photo-upload"
                className="w-full h-full block rounded-full overflow-hidden cursor-pointer"
              >
                <img
                  src={uploadedImage}
                  alt={selectedChild?.nickname || "Uploaded"}
                  className="w-full h-full rounded-full object-cover"
                />
              </label>
            ) : selectedChild?.profileImageUrl ? (
              <label
                htmlFor="child-photo-upload"
                className="w-full h-full block rounded-full overflow-hidden cursor-pointer"
              >
                <img
                  src={selectedChild.profileImageUrl}
                  alt={selectedChild.nickname}
                  className="w-full h-full rounded-full object-cover"
                />
              </label>
            ) : (
              <label
                htmlFor="child-photo-upload"
                className="flex flex-col items-center justify-center gap-1.5 w-full h-full text-[#6B9672] border-2 border-dashed border-[#C4DCC7] rounded-full bg-[#52C41A5] cursor-pointer text-base font-semibold"
              >
                <span className="text-[28px]">📷</span>
                사진 추가
              </label>
            )}
          </div>
        </div>

        {/* 나이 정보 */}
        <div className="flex justify-end -mt-6 mb-7 pr-5 flex-shrink-0">
          <div className="bg-[#52C41A20] rounded-[4px_20px_20px_20px] py-2.5 px-5 flex items-baseline gap-1 shadow-sm">
            <span className="text-base text-[#6B9672]">만</span>
            <span className="text-2xl font-bold text-[#5C8563]">
              {selectedChild ? calculateAge(selectedChild.birthDate) : "-"}
            </span>
            <span className="text-base text-[#6B9672]">세</span>
          </div>
        </div>

        {/* 리포트 버튼 */}
        <div className="flex justify-center gap-3 flex-shrink-0 mt-auto pb-3 px-5">
          {/* 아이 리포트 버튼 */}
          <button
            className="flex-1 bg-[#52C41A80] text-[#ffffff] border-none rounded-[40px] py-[15px] px-[20px] text-lg font-semibold flex items-center justify-center gap-3 cursor-pointer shadow-md"
            onClick={() => {
              if (!selectedChild) {
                showAlert("자녀를 선택해주세요.");
                return;
              }
              navigate("/report/child", {
                state: { childId: selectedChild.childId },
              });
            }}
          >
            <span className="text-[24px]">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                <line x1="8" y1="11" x2="16" y2="11"></line>
                <line x1="8" y1="16" x2="16" y2="16"></line>
              </svg>
            </span>
            아이 리포트
          </button>

          {/* 부모 리포트 버튼 */}
          <button
            className="flex-1 bg-[#52C41A80] text-[#ffffff] border-none rounded-[40px] py-[15px] px-[20px] text-lg font-semibold flex items-center justify-center gap-3 cursor-pointer shadow-md"
            onClick={() => navigate("/report/parent")}
          >
            <span className="text-[24px]">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                <line x1="8" y1="11" x2="16" y2="11"></line>
                <line x1="8" y1="16" x2="16" y2="16"></line>
              </svg>
            </span>
            부모 리포트
          </button>
        </div>
      </div>
    </>
  );
};

export default ParentMainPage;
