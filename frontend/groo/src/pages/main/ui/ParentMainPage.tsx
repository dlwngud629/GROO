import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";

const ParentMainPage = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();

  const [children, setChildren] = useState<ChildData[]>([]);
  const [selectedChild, setSelectedChild] = useState<ChildData | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 아이 목록 조회
        const childRes = await childApi.getChildren();
        if (childRes.code === "SUCCESS") {
          setChildren(childRes.data);
          if (childRes.data.length > 0) {
            setSelectedChild(childRes.data[0]);
          }
        }

        // 내 정보 조회
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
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
        <div style={styles.profileWrapper} onClick={() => navigate("/profile")}>
          <span style={styles.mileageText}>
            {user?.mileage != null ? user.mileage : 0} M
          </span>
          <div style={styles.profileCircle}>
            {user?.profileImageUrl ? (
              <img
                src={user.profileImageUrl}
                alt="Profile"
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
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
            <span style={styles.childName}>
              {selectedChild ? selectedChild.nickname : "아이 선택"}
            </span>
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

        {/* 날짜 배지와 대칭을 맞추기 위한 빈 공간 (중앙 정렬용) */}
        <div style={{ width: "60px" }}></div>
      </div>

      {/* 캐릭터 영역 */}
      <div style={styles.characterSection}>
        <div style={styles.characterCard}>
          {selectedChild?.avatarUrl ? (
            <img
              src={selectedChild.avatarUrl}
              alt={selectedChild.nickname}
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "100px",
                objectFit: "cover",
              }}
            />
          ) : (
            <div style={styles.pandaPlaceholder}>🐼</div>
          )}
        </div>
      </div>

      {/* 나이 정보 */}
      <div style={styles.ageInfoWrapper}>
        <div style={styles.ageBadge}>
          <span style={styles.ageLabel}>만</span>
          <span style={styles.ageValue}>
            {selectedChild ? calculateAge(selectedChild.birthDate) : "-"}
          </span>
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
    width: "100%",
    maxWidth: "450px", // 최대 너비 고정
    margin: "0 auto", // 중앙 정렬
    position: "relative" as const,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "10px",
    marginBottom: "40px",
    height: "50px", // 헤더 전체 높이 고정
    position: "relative" as const,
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
    position: "absolute" as const,
    left: "50%",
    transform: "translateX(-50%)",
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
  mileageText: {
    fontSize: "14px",
    fontWeight: "bold",
    color: "#A5B68D",
    marginRight: "8px",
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
