import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../../../widgets/BottomNav/ui/BottomNav";

// 아이 데이터 타입 정의
interface ChildData {
  id: number;
  name: string;
  age: number;
  reportCount: number;
  character: string;
}

const ParentMainPage = () => {
  const navigate = useNavigate();
  // 샘플 데이터
  const children: ChildData[] = [
    { id: 1, name: "서OO", age: 4, reportCount: 5, character: "🐼" },
    { id: 2, name: "김XX", age: 6, reportCount: 3, character: "🐨" },
    { id: 3, name: "이△△", age: 5, reportCount: 8, character: "🦁" },
  ];

  // 현재 선택된 아이 상태
  const [selectedChild, setSelectedChild] = useState<ChildData>(children[0]);
  // 드롭다운 열림 상태 (백엔드 연동 시 사용 예정)
  // const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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
    // setIsDropdownOpen(false);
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
<<<<<<< HEAD
        <div style={styles.profileWrapper}>
=======
        <div
          style={styles.profileWrapper}
          onClick={() => navigate("/profile")}
        >
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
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

      {/* 마일리지 카드 */}
      <div style={styles.mileageCard}>
        <span style={styles.mileageLabel}>마일리지</span>
        <span style={styles.mileageValue}>2000 M</span>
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
<<<<<<< HEAD
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
=======
            // onClick={() => setIsDropdownOpen(!isDropdownOpen)}
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
          >
            <span style={styles.childName}>{selectedChild.name}</span>
            {/* 백엔드 연동 시 드롭다운 아이콘 및 메뉴 활성화 예정 */}
            {/* 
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
            */}
          </div>

          {/* 
          {isDropdownOpen && (
            <div style={styles.dropdownMenu}>
              {children.map((child) => (
                <div
                  key={child.id}
                  style={styles.dropdownItem}
                  onClick={() => handleChildSelect(child)}
                >
                  {child.name}
                </div>
              ))}
            </div>
          )}
          */}
        </div>

        {/* 날짜 배지와 대칭을 맞추기 위한 빈 공간 (중앙 정렬용) */}
        <div style={{ width: "60px" }}></div>
      </div>

      {/* 캐릭터 영역 */}
      <div style={styles.characterSection}>
        <div style={styles.characterCard}>
          <div style={styles.pandaPlaceholder}>{selectedChild.character}</div>
        </div>
      </div>

      {/* 나이 정보 */}
      <div style={styles.ageInfoWrapper}>
        <div style={styles.ageBadge}>
          <span style={styles.ageLabel}>만</span>
          <span style={styles.ageValue}>{selectedChild.age}</span>
          <span style={styles.ageUnit}>세</span>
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

      {/* 하단 네비게이션 */}
      <BottomNav />
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#FFFFFF",
    minHeight: "100vh",
    padding: "20px",
    paddingBottom: "80px", // 내브바 높이 감소에 맞춰 100px에서 80px로 줄임
    fontFamily: "'NanumSquareNeo', sans-serif",
    maxWidth: "450px",
    margin: "0 auto",
    position: "relative" as const,
    boxShadow: "0 0 20px rgba(0,0,0,0.05)",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "10px",
    marginBottom: "40px",
    height: "50px", // 헤더 전체 높이 고정
  },
  modeSwitchBtn: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center", // 중앙 정렬 추가
    cursor: "pointer",
    gap: "2px",
    height: "100%", // 부모 높이에 맞춤
  },
  modeSwitchText: {
    fontSize: "10px",
    fontWeight: "bold",
    color: "#5D5A54",
    lineHeight: "1", // 텍스트 높이 정밀 조정
  },
  logoImg: {
    height: "35px",
    objectFit: "contain" as const,
    display: "block",
  },
  profileWrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100%", // 부모 높이에 맞춤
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
  mileageCard: {
    backgroundColor: "#EFEFEF",
    borderRadius: "15px",
    padding: "15px 25px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "40px",
  },
  mileageLabel: {
    fontSize: "18px",
    color: "#4A4A4A",
    fontWeight: "500",
  },
  mileageValue: {
    fontSize: "20px",
    fontWeight: "bold",
    color: "#A5B68D",
  },
  childSelectorSection: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "15px",
    marginBottom: "30px",
    position: "relative" as const,
  },
  dateBadge: {
    backgroundColor: "#D9D9D9",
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
    color: "#333",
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
    borderBottom: "4px solid #4A4A4A",
    paddingBottom: "5px",
    width: "180px",
  },
  childName: {
    fontSize: "32px",
    fontWeight: "bold",
    color: "#4A4A4A",
  },
  dropdownIcon: {
    fontSize: "14px",
    color: "#4A4A4A",
  },
  dropdownMenu: {
    position: "absolute" as const,
    top: "100%",
    left: "0",
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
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
    display: "flex",
    justifyContent: "center",
    marginBottom: "20px",
  },
  characterCard: {
    width: "320px",
    height: "320px",
    backgroundColor: "#F2F2F2",
    borderRadius: "100px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  pandaPlaceholder: {
    fontSize: "180px",
  },
  ageInfoWrapper: {
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "30px",
    paddingRight: "20px",
  },
  ageBadge: {
    backgroundColor: "#D9D9D9",
    borderRadius: "4px 20px 20px 20px",
    padding: "10px 20px",
    display: "flex",
    alignItems: "baseline",
    gap: "4px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  ageLabel: {
    fontSize: "16px",
    color: "#4A4A4A",
  },
  ageValue: {
    fontSize: "24px",
    fontWeight: "bold",
    color: "#000",
  },
  ageUnit: {
    fontSize: "16px",
    color: "#4A4A4A",
  },
  reportButtonWrapper: {
    display: "flex",
    justifyContent: "center",
  },
  reportButton: {
    backgroundColor: "#7A766F",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "40px", // 더 둥글게 수정
    padding: "15px 45px", // 패딩 조절
    fontSize: "24px", // 글자 크기 키움
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "20px", // 아이콘과 글자 간격 키움
    cursor: "pointer",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
  reportIcon: {
    fontSize: "32px", // 아이콘 크기 키움
  },
};

export default ParentMainPage;
