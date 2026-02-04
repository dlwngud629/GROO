import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
import glassesIcon from "../assets/Glasses.png";
import treeFillIcon from "../assets/Tree_fill.png";
import treeBasic from "../../chat/assets/tree_basic.png";

const ChildrenMainPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useAuthStore();
  const [children, setChildren] = useState<ChildData[]>([]);
  const [selectedChild, setSelectedChild] = useState<ChildData | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 자녀 목록 조회 (GET /api/v1/children)
        const childRes = await childApi.getChildren();
        if (childRes.code === "SUCCESS") {
          setChildren(childRes.data);
          if (childRes.data.length > 0) {
            // ParentMainPage에서 전달된 selectedChildId가 있으면 그 아이 선택
            const selectedChildId = location.state?.selectedChildId;
            if (selectedChildId) {
              const child = childRes.data.find(
                (c) => c.childId === selectedChildId,
              );
              setSelectedChild(child || childRes.data[0]);
            } else {
              // 없으면 첫 번째 아이를 기본으로 선택
              setSelectedChild(childRes.data[0]);
            }
          }
        }

        // 내 상세 정보 조회 (GET /api/v1/members/me) - 마일리지 등 포함
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          console.log("ChildrenMainPage - User data:", memberRes.data);
          console.log(
            "ChildrenMainPage - Profile Image URL:",
            memberRes.data.profileImageUrl,
          );
          setUser(memberRes.data);
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
      }
    };
    fetchData();
  }, [setUser]);

  // 오늘 날짜 포맷 (예: 1월 21일)
  const today = new Date();
  const dateString = `${today.getMonth() + 1}월 ${today.getDate()}일`;

  return (
    <div className="bg-white h-screen px-5 font-nanum w-full max-w-[450px] mx-auto relative flex flex-col overflow-hidden">
      {/* 헤더 */}
      <div className="flex items-center justify-between mt-[10px] mb-5 h-[50px] relative">
        {/* 왼쪽 위: 부모모드 전환 버튼 */}
        <div
          className="flex flex-col items-center justify-center cursor-pointer gap-[2px] h-full"
          onClick={() => navigate("/main/parent")}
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
            부모모드
          </span>
        </div>

        {/* 중앙: 로고 */}
        <img
          src="/Logo_groo.png"
          alt="Groo"
          className="h-[35px] object-contain absolute left-1/2 -translate-x-1/2"
        />

        {/* 오른쪽 위: 자녀 프로필 표시 */}
        <div
          className="flex items-center justify-center h-full cursor-pointer"
          onClick={() => {
            if (selectedChild?.childId) {
              navigate(`/profile/child/${selectedChild.childId}`);
            }
          }}
        >
          <span className="text-sm font-bold text-[#A5B68D] mr-2">
            {user?.mileage != null ? user.mileage : 0} M
          </span>
          <div className="w-[35px] h-[35px] rounded-full bg-[#E8F3E8] flex items-center justify-center text-xl">
            {selectedChild?.profileImageUrl ? (
              <img
                src={selectedChild.profileImageUrl}
                alt="Child Profile"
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

      {/* 메인 컨텐츠 영역 */}
      <div className="flex-1 flex flex-col items-center pb-8">
        {/* 날짜 및 이름 */}
        <div className="flex flex-col items-center justify-center w-full gap-3 mb-3 h-[150px]">
          <span className="bg-[#E4EFE7] text-[#5D8E6C] px-[25px] py-[10px] rounded-[30px] text-[22px] font-bold flex items-center justify-center">
            {dateString}
          </span>
          <div className="flex flex-col items-center gap-1 h-[90px] justify-center">
            <div className="flex items-center border-b-4 border-[#5D8E6C] pb-[2px]">
              <span className="text-[32px] font-black text-[#5D8E6C]">
                쑥쑥이
              </span>
            </div>
            <div className="h-[28px] flex items-center justify-center">
              {selectedChild && (
                <span className="text-[22px] font-bold text-[#A5B68D]">
                  {selectedChild.nickname}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 캐릭터 이미지 */}
        <div className="flex-1 flex items-center justify-center w-full mb-3 min-h-0">
          <img
            src={treeBasic}
            alt="Character"
            className="w-full max-w-[200px] h-auto max-h-full object-contain"
          />
        </div>

        {/* 하단 버튼 영역 */}
        <div className="flex flex-col gap-[15px] w-4/5">
          <button
            className="bg-[#52C41A90] text-white py-[15px] px-0 rounded-[20px] border-none text-lg font-bold cursor-pointer flex items-center justify-center gap-[10px] shadow-[0_4px_6px_rgba(0,0,0,0.1)]"
            onClick={() => navigate("/avatar")}
          >
            <img
              src={glassesIcon}
              alt="꾸며주기"
              className="w-6 h-6 object-contain"
            />
            쑥쑥이 꾸며주기
          </button>
          <button
            className="bg-[#52C41A90] text-white py-[15px] px-0 rounded-[20px] border-none text-lg font-bold cursor-pointer flex items-center justify-center gap-[10px] shadow-[0_4px_6px_rgba(0,0,0,0.1)]"
            onClick={() => navigate("/chat/children")}
          >
            <img
              src={treeFillIcon}
              alt="대화하기"
              className="w-6 h-6 object-contain"
            />
            쑥쑥이랑 대화하기
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChildrenMainPage;
