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
    <div style={styles.navContainer}>
      {navItems.map((item) => (
        <div
          key={item.path}
          style={styles.navItem}
          onClick={() => navigate(item.path)}
        >
          <div style={styles.iconWrapper}>
            <img
              src={isActive(item.path) ? item.activeIcon : item.inactiveIcon}
              alt={item.label}
              style={{
                width:
                  item.label === "HOME"
                    ? !isActive(item.path)
                      ? "37px"
                      : "32px"
                    : !isActive(item.path)
                      ? "34px"
                      : "32px",
                height:
                  item.label === "HOME"
                    ? !isActive(item.path)
                      ? "37px"
                      : "32px"
                    : !isActive(item.path)
                      ? "34px"
                      : "32px",
                objectFit: "contain",
              }}
            />
          </div>
          <span
            style={{
              ...styles.label,
              color: isActive(item.path) ? "#5D5A54" : "#8E8E8E",
              fontWeight: isActive(item.path) ? "bold" : "600",
            }}
          >
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
};

const styles = {
  navContainer: {
    position: "fixed" as const,
    bottom: 0,
    left: "50%",
    transform: "translateX(-50%)",
    width: "100%",
    maxWidth: "450px",
    height: "70px",
    backgroundColor: "#ffffff",
    display: "flex",
    justifyContent: "space-around",
    alignItems: "center",
    paddingBottom: "5px",
    zIndex: 1000,
  },
  navItem: {
    flex: 1, // 모든 아이템이 동일한 너비를 갖도록 설정
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    color: "#5D5A54",
    cursor: "pointer",
    gap: "2px",
  },
  iconWrapper: {
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "4px",
  },
  label: {
    fontWeight: "600",
    fontFamily: "'NanumBarunGothic', sans-serif",
  },
};

export default BottomNav;
