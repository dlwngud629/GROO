import { motion } from "framer-motion";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";
import Card from "../../../shared/ui/Card/Card";
import { useParentMain } from "../../../features/main/model/useParentMain";
import { calculateAge, getCurrentDateInfo } from "../../../shared/lib/dateUtils";

const ParentMainPage = () => {
  const {
    user,
    children,
    selectedChild,
    isDropdownOpen,
    setIsDropdownOpen,
    uploadedImage,
    isModalOpen,
    setIsModalOpen,
    modalMessage,
    handleChildSelect,
    handlePhotoSelect,
    showAlert,
    navigate,
  } = useParentMain();

  const { month, day, dayName } = getCurrentDateInfo();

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
              {month}월 {day}일
            </span>
            <span className="text-[12px] text-gray-500 font-bold">
              {dayName}요일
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
            <Button
              variant="ghost"
              size="none"
              className="w-full bg-white/60 backdrop-blur-md shadow-sm h-14 rounded-[20px] px-5 flex items-center justify-between border border-white/50 active:scale-[0.99]"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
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
            </Button>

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
          <Card padding="none" className="aspect-[5/6] relative">
            <label
              htmlFor="child-photo-upload"
              className="w-full h-full block cursor-pointer"
            >
              {uploadedImage || selectedChild?.profileImageUrl ? (
                <img
                  src={(uploadedImage || selectedChild?.profileImageUrl) ?? undefined}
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
          </Card>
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
            <Button
              variant="gradient-green"
              className="p-5 flex-col items-start text-left"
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
            </Button>

            <Button
              variant="gradient-teal"
              className="p-5 flex-col items-start text-left"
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
            </Button>
          </div>

          <Button
            variant="gradient-mixed"
            size="full"
            leftIcon={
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
            }
            onClick={() => navigate("/main/children")}
          >
            아이 모드로 전환
          </Button>
        </div>
      </div>
    </>
  );
};

export default ParentMainPage;
