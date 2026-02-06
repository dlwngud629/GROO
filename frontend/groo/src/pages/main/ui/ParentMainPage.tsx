import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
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

  // const showAlert = (msg: string) => {
  //   setModalMessage(msg);
  //   setIsModalOpen(true);
  // };

  // 데이터 로드 및 401 체크
  useEffect(() => {
    const fetchData = async () => {
      try {
        const childRes = await childApi.getChildren();
        if (childRes.code === "SUCCESS") {
          setChildren(childRes.data);
          if (childRes.data.length > 0) {
            // 선택된 아이가 없을 때만 초기 선택: 가장 나이 어린(최신 birthDate) 아이를 선택
            const youngest = childRes.data.reduce((a, b) =>
              new Date(a.birthDate) > new Date(b.birthDate) ? a : b,
            );
            setSelectedChild((prev) => prev ?? youngest);
          }
        }

        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          setUser(memberRes.data);
        }
      } catch (error: any) {
        console.error("Failed to fetch data", error);
        if (error.response?.status === 401) {
          // 토큰 만료 시 로그인 페이지로 유도
          showAlert("인증이 만료되었습니다. 다시 로그인해주세요.");
          setTimeout(() => navigate("/login"), 2000);
        }
      }
    };
    fetchData();
  }, [setUser, navigate]);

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

  const today = new Date();
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();
  const currentDayName = dayNames[today.getDay()];

  const handleChildSelect = (child: ChildData) => {
    setSelectedChild(child);
    setIsDropdownOpen(false);
    setUploadedImage(null);
  };

  // 사진 업로드 및 즉시 반영 로직
  const handlePhotoSelect = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!selectedChild) {
      showAlert("자녀를 선택해주세요.");
      return;
    }

    // 1. 미리보기 즉시 적용
    const previewUrl = URL.createObjectURL(file);
    setUploadedImage(previewUrl);

    try {
      // 2. 서버 업로드
      const uploadResponse = await memberApi.uploadProfileImage(file);
      if (uploadResponse.code === "SUCCESS") {
        const newImageUrl = uploadResponse.data.url;

        // 3. 자녀 정보 업데이트
        const updateRes = await childApi.updateChild(selectedChild.childId, {
          profileImageUrl: newImageUrl,
        });

        if (updateRes.code === "SUCCESS") {
          // 4. 로컬 상태 업데이트 (중요: 그래야 새로고침 없이 바뀜)
          const updatedChild = {
            ...selectedChild,
            profileImageUrl: newImageUrl,
          };
          setSelectedChild(updatedChild);
          setChildren((prev) =>
            prev.map((c) =>
              c.childId === selectedChild.childId ? updatedChild : c,
            ),
          );

          setUploadedImage(null);
          showAlert("사진이 저장되었습니다.");
        }
      }
    } catch (error: any) {
      setUploadedImage(null);
      if (error.response?.status === 401) {
        showAlert("인증이 만료되어 사진을 저장할 수 없습니다.");
      } else {
        showAlert("사진 업로드 중 오류가 발생했습니다.");
      }
    }
  };

  return (
    <>
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 overflow-hidden font-nanum w-full max-w-[450px] mx-auto relative box-border flex flex-col pt-2">
        {/* 헤더 섹션: 날짜(좌) - 로고(중) - 프로필(우) */}
        <div className="z-[70] flex items-center justify-between px-5 h-[60px] relative flex-shrink-0">
          <div className="flex flex-col items-start leading-tight">
            <span className="text-[17px] font-extrabold text-gray-900">
              {currentMonth}월 {currentDay}일
            </span>
            <span className="text-[12px] text-gray-500 font-bold">
              {currentDayName}요일
            </span>
          </div>

          <img
            src="/Logo_groo.png"
            alt="Groo"
            className="h-[28px] absolute left-1/2 -translate-x-1/2"
          />

          <div
            className="flex items-center gap-2 bg-white/70 backdrop-blur-md px-3 py-1.5 rounded-full cursor-pointer shadow-sm border border-white/50 active:scale-95"
            onClick={() =>
              navigate("/profile", {
                state: { selectedChildId: selectedChild?.childId },
              })
            }
          >
            <span className="text-sm font-bold text-[#6B9672]">
              {user?.mileage != null ? user.mileage.toLocaleString() : 0}P
            </span>
            <div className="w-7 h-7 rounded-full bg-white overflow-hidden border border-[#DDEADD]">
              <img
                src={user?.profileImageUrl || "/default_profile.png"}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 아기 선택 드롭다운 */}
        <div className="z-[60] flex flex-col w-full px-5 mb-4 pt-7 relative">
          <div className="relative w-full">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full bg-white/60 backdrop-blur-md shadow-sm h-14 rounded-[20px] px-5 flex items-center justify-between border border-white/50 active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center border border-green-100 shadow-sm">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z"
                      stroke="#4CAF50"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M8 13C8.5 14.5 10 15.5 12 15.5C14 15.5 15.5 14.5 16 13"
                      stroke="#4CAF50"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <circle cx="9" cy="10" r="1.5" fill="#4CAF50" />
                    <circle cx="15" cy="10" r="1.5" fill="#4CAF50" />
                  </svg>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[16px] font-bold text-gray-800">
                    {selectedChild ? selectedChild.nickname : "아이 선택"}
                  </span>
                  {selectedChild && (
                    <span className="text-[13px] text-gray-500 font-medium">
                      {calculateAge(selectedChild.birthDate)}세
                    </span>
                  )}
                </div>
              </div>
              <svg
                className={`w-5 h-5 text-gray-400 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {isDropdownOpen && (
              <div className="absolute top-[110%] left-0 right-0 bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl overflow-hidden z-[100] border border-gray-100">
                {children.map((child) => (
                  <button
                    key={child.childId}
                    onClick={() => handleChildSelect(child)}
                    className="w-full px-6 py-4 flex flex-col items-start hover:bg-green-50 transition-colors border-b last:border-none border-gray-50"
                  >
                    <span className="text-[15px] font-bold text-gray-800">
                      {child.nickname}
                    </span>
                    <span className="text-[12px] text-gray-500">
                      {calculateAge(child.birthDate)}세
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 사진 카드 영역 (비율 aspect-[5/6]) */}
        <div className="z-10 px-5 mb-4 flex-shrink-0 relative">
          <div className="aspect-[5/6] rounded-[30px] overflow-hidden bg-white shadow-lg border border-white/50 relative">
            <label
              htmlFor="child-photo-upload"
              className="w-full h-full block cursor-pointer"
            >
              {uploadedImage || selectedChild?.profileImageUrl ? (
                <img
                  src={uploadedImage || selectedChild?.profileImageUrl}
                  alt="child"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-green-50 to-emerald-100">
                  <svg
                    width="40"
                    height="40"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#A0AEC0"
                    strokeWidth="1.5"
                  >
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h3l2-3h8l2 3h3a2 2 0 0 1 2 2z"></path>
                    <circle cx="12" cy="13" r="4"></circle>
                  </svg>
                  <div className="text-gray-400 font-bold text-sm">
                    오늘의 우리 아이 사진
                  </div>
                </div>
              )}
            </label>
          </div>
        </div>

        <input
          id="child-photo-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handlePhotoSelect}
        />

        {/* 하단 버튼 섹션 */}
        <div className="z-20 px-5 space-y-3 mt-auto mb-10">
          <div className="grid grid-cols-2 gap-3">
            <button
              className="bg-gradient-to-br from-green-500 to-emerald-500 p-5 rounded-2xl shadow-lg active:scale-95 transition-all text-left"
              onClick={() =>
                selectedChild
                  ? navigate("/report/child", {
                      state: { childId: selectedChild.childId },
                    })
                  : showAlert("자녀를 선택해주세요.")
              }
            >
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-3">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.5"
                >
                  <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
                  <polyline points="16 7 22 7 22 13"></polyline>
                </svg>
              </div>
              <div className="text-white/80 text-[11px] font-medium">
                우리 아이 속마음
              </div>
              <div className="text-white font-bold text-base">아기 리포트</div>
            </button>

            <button
              className="bg-gradient-to-br from-teal-500 to-cyan-500 p-5 rounded-2xl shadow-lg active:scale-95 transition-all text-left"
              onClick={() => navigate("/report/parent")}
            >
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-3">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.5"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.72-8.72 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
              </div>
              <div className="text-white/80 text-[11px] font-medium">
                부모님의 마음도 알아봐요
              </div>
              <div className="text-white font-bold text-base">부모 리포트</div>
            </button>
          </div>

          <button
            className="w-full bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 p-5 rounded-2xl shadow-lg flex items-center justify-center gap-3 active:scale-[0.98] transition-all"
            onClick={() => navigate("/main/children")}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" />
              <path
                d="M8 14c1.5 2 6.5 2 8 0"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="9" cy="10" r="1.2" fill="white" />
              <circle cx="15" cy="10" r="1.2" fill="white" />
            </svg>
            <span className="text-white font-bold text-lg">
              아이 모드로 전환
            </span>
          </button>
        </div>
      </div>
    </>
  );
};

export default ParentMainPage;
