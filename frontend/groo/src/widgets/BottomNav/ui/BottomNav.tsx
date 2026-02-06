import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import homeFillIcon from "../assets/home_fill.png";
import homeLineIcon from "../assets/home.png";
import calendarFillIcon from "../assets/Date_range_fill.png";
import calendarLineIcon from "../assets/Date_range.png";
import policiesFillIcon from "../assets/Wallet_fill.png";
import policiesLineIcon from "../assets/Wallet.png";
import chatFillIcon from "../assets/Mic_fill.png";
import chatLineIcon from "../assets/Mic.png";
import boardsFillIcon from "../assets/Group_fill.png";
import boardsLineIcon from "../assets/Group.png";

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 현재 경로와 일치하는지 확인하는 함수
  const isActive = (path: string) => location.pathname === path;

  // 네비게이션 아이템 정보 구성
  const navItems = [
    {
      label: "일정",
      path: "/calendar",
      activeIcon: calendarFillIcon,
      inactiveIcon: calendarLineIcon,
    },
    {
      label: "지원금",
      path: "/policy",
      activeIcon: policiesFillIcon,
      inactiveIcon: policiesLineIcon,
    },
    {
      label: "HOME",
      path: "/main/parent",
      activeIcon: homeFillIcon,
      inactiveIcon: homeLineIcon,
    },
    {
      label: "AI 챗봇",
      path: "/chat/parent",
      activeIcon: chatFillIcon,
      inactiveIcon: chatLineIcon,
    },
    {
      label: "커뮤니티",
      path: "/boards",
      activeIcon: boardsFillIcon,
      inactiveIcon: boardsLineIcon,
    },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[450px] h-[70px] bg-white flex justify-around items-center pb-1 z-[1000] border-t border-gray-100 shadow-md">
      {navItems.map((item) => {
        const active = isActive(item.path);
        const isHome = item.label === "HOME";

        // 아이콘 크기 동적 계산 (Tailwind 클래스로 대체하기엔 복잡한 조건부 로직이라 인라인 스타일 유지하되 간소화)
        // HOME: active ? 32 : 37
        // Others: active ? 32 : 34
        const iconSize = isHome
          ? active
            ? "32px"
            : "37px"
          : active
            ? "32px"
            : "34px";

        return (
          <div
            key={item.path}
            className="flex-1 flex flex-col items-center justify-center cursor-pointer gap-0.5"
            onClick={() => navigate(item.path)}
          >
            <div className="w-8 h-8 flex items-center justify-center mb-1">
              <img
                src={active ? item.activeIcon : item.inactiveIcon}
                alt={item.label}
                style={{
                  width: iconSize,
                  height: iconSize,
                  objectFit: "contain",
                }}
              />
            </div>
            <span
              className={`text-[11px] font-nanum ${
                active ? "text-[#5D5A54] font-bold" : "text-[#8E8E8E] font-semibold"
              }`}
            >
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default BottomNav;
