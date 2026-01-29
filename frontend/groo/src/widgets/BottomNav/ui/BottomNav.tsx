import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // 현재 경로와 일치하는지 확인하는 함수
  const isActive = (path: string) => location.pathname === path;

  return (
    <div style={styles.navContainer}>
      <div style={styles.navItem} onClick={() => navigate("/calendar")}>
        <div style={styles.iconWrapper}>
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isActive("/calendar") ? "#A5B68D" : "#8E8E8E"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
            <rect
              x="7"
              y="14"
              width="4"
              height="2"
              fill={isActive("/calendar") ? "#A5B68D" : "#8E8E8E"}
            />
            <rect
              x="13"
              y="14"
              width="4"
              height="2"
              fill={isActive("/calendar") ? "#A5B68D" : "#8E8E8E"}
            />
          </svg>
        </div>
        <span
          style={{
            ...styles.label,
            color: isActive("/calendar") ? "#5D5A54" : "#8E8E8E",
          }}
        >
          일정
        </span>
      </div>

      <div style={styles.navItem} onClick={() => navigate("/policies")}>
        <div style={styles.iconWrapper}>
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isActive("/policies") ? "#A5B68D" : "#8E8E8E"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" />
            <path d="M4 6v12c0 1.1.9 2 2 2h14v-4" />
            <path d="M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2h4v-4h-4z" />
          </svg>
        </div>
        <span
          style={{
            ...styles.label,
            color: isActive("/policies") ? "#5D5A54" : "#8E8E8E",
          }}
        >
          지원금
        </span>
      </div>

      <div style={styles.navItem} onClick={() => navigate("/main/parent")}>
        <div style={styles.iconWrapper}>
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill={isActive("/main/parent") ? "#A5B68D" : "#8E8E8E"}
          >
            <path d="M12 3L4 9v12h5v-7h6v7h5V9l-8-6z" />
          </svg>
        </div>
        <span
          style={{
            ...styles.label,
            fontWeight: isActive("/main/parent") ? "bold" : "600",
            color: isActive("/main/parent") ? "#5D5A54" : "#8E8E8E",
          }}
        >
          HOME
        </span>
      </div>

      <div style={styles.navItem} onClick={() => navigate("/chat/parent")}>
        <div style={styles.iconWrapper}>
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isActive("/chat") ? "#A5B68D" : "#8E8E8E"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </svg>
        </div>
        <span
          style={{
            ...styles.label,
            color: isActive("/chat") ? "#5D5A54" : "#8E8E8E",
          }}
        >
          AI 챗봇
        </span>
      </div>

      <div style={styles.navItem} onClick={() => navigate("/boards")}>
        <div style={styles.iconWrapper}>
          <svg
            width="32"
            height="32"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isActive("/boards") ? "#A5B68D" : "#8E8E8E"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <span
          style={{
            ...styles.label,
            color: isActive("/boards") ? "#5D5A54" : "#8E8E8E",
          }}
        >
          커뮤니티
        </span>
      </div>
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
    borderTop: "1px solid #F0F0F0",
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
    fontFamily: "'NanumSquareNeo', sans-serif",
  },
};

export default BottomNav;
