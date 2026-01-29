import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sun, Cloud } from "lucide-react";
import { motion } from "framer-motion";
import defaultBabyImg from "../assets/yw.jpg";

// API 명세서에 맞춘 아이 데이터 타입 정의
interface ChildData {
  childId: number;
  nickname: string;
  age: number;
  avatarUrl: string | null;
}

const ParentMainPage = () => {
  const navigate = useNavigate();
  // 명세서 예시 데이터 기반 샘플 데이터
  const children: ChildData[] = [
    {
      childId: 3,
      nickname: "첫째",
      age: 4,
      avatarUrl: null,
    },
    { childId: 4, nickname: "둘째", age: 2, avatarUrl: null },
    { childId: 5, nickname: "셋째", age: 5, avatarUrl: null },
  ];

  // 현재 선택된 아이 상태
  const [selectedChild, setSelectedChild] = useState<ChildData>(children[0]);
  // 드롭다운 열림 상태
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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
  };

  return (
    <div style={styles.container}>
      {/* 상단 헤더 */}
      <div style={styles.header}>
        <div
          style={styles.modeSwitchBtn}
          onClick={() => navigate("/main/children")}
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
          <span style={styles.modeSwitchText}>아이모드</span>
        </div>
        <img src="/Logo_groo.png" alt="Groo" style={styles.logoImg} />

        <div style={styles.headerRightGroup}>
          <span style={styles.headerMileage}>2,000 P</span>
          <div
            style={styles.profileWrapper}
            onClick={() => navigate("/profile")}
          >
            <div style={styles.profileCircle}>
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
            </div>
          </div>
        </div>
      </div>

      {/* 아이 선택 및 날짜 영역 */}
      <div style={styles.childSelectorSection}>
        <div style={styles.dateBadge}>
          <div style={styles.dateMonth}>{currentMonth}</div>
          <div style={styles.dateDay}>{currentDay}</div>
        </div>

        <div style={styles.dropdownContainer}>
          <div
            style={styles.childNameWrapper}
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <span style={styles.childName}>{selectedChild.nickname}</span>
            <span style={styles.dropdownIcon}>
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
                <path d={isDropdownOpen ? "M18 15l-6-6-6 6" : "M6 9l6 6 6-6"} />
              </svg>
            </span>
          </div>

          {isDropdownOpen && (
            <div style={styles.dropdownMenu}>
              {children.map((child) => (
                <div
                  key={child.childId}
                  style={styles.dropdownItem}
                  onClick={() => handleChildSelect(child)}
                >
                  {child.nickname}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 나이 정보 (이름 옆으로 이동) */}
        <div style={styles.ageBadge}>
          <span style={styles.ageLabel}>만</span>
          <span style={styles.ageValue}>{selectedChild.age}</span>
          <span style={styles.ageUnit}>세</span>
        </div>
      </div>

      {/* 캐릭터 영역 (자연 테마 적용) */}
      <div style={styles.characterSection}>
        {/* 날씨 요소 */}
        <Sun size={32} color="#FFD700" fill="#FFD700" style={styles.sunIcon} />
        <Cloud
          size={48}
          color="#FFFFFF"
          fill="#FFFFFF"
          style={styles.cloudIcon}
        />

        {/* 뒤에 돌아가는 반원 (지구) */}
        <motion.div
          style={styles.rotatingEarth}
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        >
          {/* 지구 표면 장식 (회전 효과를 확인하기 위함) */}
          <div style={styles.earthPattern1} />
          <div style={styles.earthPattern2} />
          <div style={styles.earthPattern3} />
        </motion.div>

        {/* 캐릭터 (지구 위에 배치 + 걷는 애니메이션) */}
        <div style={styles.characterOverlay}>
          <div style={styles.characterWrapper}>
            {/* 말풍선 */}
            <div style={styles.speechBubble}>
              <p style={styles.speechText}>
                우리 아이와 함께 따뜻한 하루 보내세요!
              </p>
              <div style={styles.speechTail}></div>
            </div>

            <motion.div
              animate={{
                y: [0, -5, 0],
                rotate: [-1, 1, -1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <img
                src={selectedChild.avatarUrl || defaultBabyImg}
                alt={selectedChild.nickname}
                style={styles.characterImage}
              />
            </motion.div>
          </div>
        </div>
      </div>

      {/* 데일리 리포트 버튼 */}
      <div style={styles.reportButtonWrapper}>
        <button
          style={styles.reportButton}
          onClick={() => navigate("/reports")}
        >
          <span style={styles.reportIcon}>
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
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
          데일리 리포트
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#F9F8F6",
    minHeight: "100vh",
    padding: "20px",
    paddingBottom: "80px",
    fontFamily: "'NanumSquareNeo', sans-serif",
    width: "100%",
    maxWidth: "450px",
    margin: "0 auto",
    position: "relative" as const,
    overflow: "hidden", // 지구 원이 커서 넘치므로 숨김
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "10px",
    marginBottom: "30px",
    height: "50px",
    position: "relative" as const,
  },
  modeSwitchBtn: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    gap: "2px",
    height: "100%",
    zIndex: 10,
  },
  modeSwitchText: {
    fontSize: "10px",
    fontWeight: "bold",
    color: "#5D5A54",
    lineHeight: "1",
  },
  logoImg: {
    height: "35px",
    objectFit: "contain" as const,
    display: "block",
    position: "absolute" as const,
    left: "50%",
    transform: "translateX(-50%)",
  },
  headerRightGroup: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    zIndex: 10,
  },
  headerMileage: {
    fontSize: "14px",
    fontWeight: "800",
    color: "#6D9886", // 테마와 어울리는 그린톤
  },
  profileWrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    cursor: "pointer",
  },
  profileCircle: {
    width: "35px",
    height: "35px",
    borderRadius: "50%",
    backgroundColor: "#E0E0E0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },
  // Removed mileageCard and mileageLabel/Value
  childSelectorSection: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "15px",
    marginBottom: "10px", // 간격 약간 줄임
    position: "relative" as const,
    zIndex: 20, // 지구보다 위에 있어야 함
  },
  dateBadge: {
    backgroundColor: "#50483D30",
    borderRadius: "20px 20px 4px 20px",
    width: "60px",
    height: "60px",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  dateMonth: {
    fontSize: "11px",
    fontWeight: "bold",
    color: "#666",
  },
  dateDay: {
    fontSize: "22px",
    fontWeight: "bold",
    color: "#50483D",
  },
  dropdownContainer: {
    position: "relative" as const,
    cursor: "pointer",
  },
  childNameWrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    borderBottom: "4px solid #50483D",
    paddingBottom: "5px",
    width: "180px",
  },
  childName: {
    fontSize: "32px",
    fontWeight: "800",
    color: "#50483D",
  },
  dropdownIcon: {
    fontSize: "14px",
    color: "#50483D",
  },
  dropdownMenu: {
    position: "absolute" as const,
    top: "100%",
    left: "0",
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    zIndex: 100,
    marginTop: "5px",
    overflow: "hidden",
  },
  dropdownItem: {
    padding: "12px",
    fontSize: "18px",
    textAlign: "center" as const,
    borderBottom: "1px solid #F0F0F0",
    color: "#4A4A4A",
    transition: "background-color 0.2s",
  },
  characterSection: {
    position: "relative" as const,
    width: "100%",
    height: "320px", // 영역 높이 확보
    marginBottom: "0px",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "flex-end", // 하단 정렬
  },
  rotatingEarth: {
    position: "absolute" as const,
    bottom: "-480px", // 더 아래로 내림
    left: "50%",
    width: "550px",
    height: "550px",
    borderRadius: "50%",
    backgroundColor: "#e7ede0", // 파스텔 그린 톤
    // border: "3px dashed #d4e0c8", // 회전감을 주기 위한 점선 테두리
    zIndex: 0,
    marginLeft: "-275px", // 중앙 정렬
  },
  earthPattern1: {
    position: "absolute" as const,
    top: "10%",
    left: "20%",
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "rgba(81, 168, 107, 0.1)",
  },
  earthPattern2: {
    position: "absolute" as const,
    top: "15%",
    right: "30%",
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    backgroundColor: "rgba(38, 76, 36, 0.06)",
  },
  earthPattern3: {
    position: "absolute" as const,
    bottom: "20%",
    left: "40%",
    width: "30px",
    height: "30px",
    borderRadius: "50%",
    backgroundColor: "rgba(71, 109, 51, 0.1)",
  },
  speechBubble: {
    backgroundColor: "#FFFFFF",
    padding: "8px 16px",
    borderRadius: "16px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    zIndex: 10,
    maxWidth: "200px",
    marginBottom: "30px", // 이미지 위쪽 여백 늘림
    position: "relative" as const, // Flex Flow 내 배치
  },
  speechText: {
    fontSize: "13px",
    fontWeight: "bold",
    color: "#6D9886",
    margin: 0,
    textAlign: "center" as const,
  },
  speechTail: {
    position: "absolute" as const,
    bottom: "-6px",
    left: "50%",
    transform: "translateX(-50%)",
    width: "0",
    height: "0",
    borderLeft: "6px solid transparent",
    borderRight: "6px solid transparent",
    borderTop: "6px solid #FFFFFF",
  },
  sunIcon: {
    position: "absolute" as const,
    top: "10px",
    left: "30px",
    opacity: 0.9,
  },
  cloudIcon: {
    position: "absolute" as const,
    top: "20px",
    right: "40px",
    opacity: 0.8,
  },
  characterOverlay: {
    position: "absolute" as const,
    bottom: "20px", // 지구 바로 위로 배치되도록 조정
    width: "100%",
    height: "150px",
    display: "flex",
    justifyContent: "center",
    alignItems: "flex-end",
    zIndex: 5,
  },
  characterWrapper: {
    position: "relative" as const,
    zIndex: 6,
    marginBottom: "0px",
    display: "flex", // Flex 추가
    flexDirection: "column" as const,
    alignItems: "center",
  },
  characterImage: {
    width: "120px", // 캐릭터 크기 축소 (비율 맞춤)
    height: "auto",
    filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.1))",
  },
  // Removed cameraButton and cameraIconImg
  ageInfoWrapper: {
    // Removed
    display: "none",
  },
  ageBadge: {
    backgroundColor: "#50483D30",
    borderRadius: "15px", // Rounded clearer
    padding: "6px 12px",
    display: "flex",
    alignItems: "baseline",
    gap: "4px",
    // boxShadow removed for cleaner look next to name
    // boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  ageLabel: {
    fontSize: "12px",
    color: "#666",
  },
  ageValue: {
    fontSize: "16px",
    fontWeight: "bold",
    color: "#4A4A4A",
  },
  ageUnit: {
    fontSize: "12px",
    color: "#666",
  },
  reportButtonWrapper: {
    display: "flex",
    justifyContent: "center",
    position: "relative" as const,
    zIndex: 20,
  },
  reportButton: {
    backgroundColor: "#50483D99",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "20px",
    padding: "15px 45px",
    fontSize: "20px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "20px",
    cursor: "pointer",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
  reportIcon: {
    width: "28px",
    height: "28px",
    display: "flex",
    alignItems: "center",
  },
};

export default ParentMainPage;
