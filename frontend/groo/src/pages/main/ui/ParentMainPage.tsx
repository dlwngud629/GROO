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
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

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

  const handlePhotoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setUploadedImage(previewUrl);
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

      {/* 사진 업로드 입력 (숨김) */}
      <input
        id="child-photo-upload"
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={handlePhotoSelect}
      />

      {/* 캐릭터 영역 */}
      <div style={styles.characterSection}>
        <div style={styles.characterCard}>
          {uploadedImage ? (
            <label htmlFor="child-photo-upload" style={styles.imageClickable}>
              <img
                src={uploadedImage}
                alt={selectedChild?.nickname || "Uploaded"}
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            </label>
          ) : selectedChild?.avatarUrl ? (
            <label htmlFor="child-photo-upload" style={styles.imageClickable}>
              <img
                src={selectedChild.avatarUrl}
                alt={selectedChild.nickname}
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            </label>
          ) : (
            <label htmlFor="child-photo-upload" style={styles.uploadButton}>
              <span style={styles.uploadIcon}>📷</span>
              사진 추가
            </label>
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
    backgroundColor: "#FFFFFF",
    height: "100%",
    overflow: "hidden",
    padding: "20px",
    paddingBottom: "0",
    fontFamily: "'NanumSquareNeo', sans-serif",
    width: "100%",
    maxWidth: "450px",
    margin: "0 auto",
    position: "relative" as const,
    boxSizing: "border-box" as const,
    display: "flex",
    flexDirection: "column" as const,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "10px",
    marginBottom: "10px", // 여백 줄임 20 -> 10
    height: "50px",
    position: "relative" as const,
    flexShrink: 0,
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
    gap: "20px",
    padding: "10px 0",
    marginBottom: "20px",
    position: "relative" as const,
    flexShrink: 0,
  },
  dateBadge: {
    backgroundColor: "#D9D9D9",
    borderRadius: "22px 22px 6px 22px",
    width: "72px",
    height: "72px",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  dateMonth: {
    fontSize: "12px",
    fontWeight: "bold",
    color: "#666",
  },
  dateDay: {
    fontSize: "24px",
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
    gap: "12px",
    borderBottom: "4px solid #4A4A4A",
    paddingBottom: "6px",
    width: "200px",
  },
  childName: {
    fontSize: "34px",
    fontWeight: "bold",
    color: "#4A4A4A",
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
    justifyContent: "center",
    alignItems: "center",
    marginBottom: "10px", // 여백 줄임 20 -> 10
    flex: 1, // 남은 공간 모두 차지
    minHeight: 0,
    overflow: "hidden",
    width: "100%", // 가로 꽉 채움
  },
  characterCard: {
    // 반응형이되 섹션을 최대한 채우면서 스크롤이 안 생기도록 제한
    width: "min(320px, 90vw, 50vh)",
    maxWidth: "100%",
    maxHeight: "50vh",
    height: "auto",
    aspectRatio: "1 / 1",
    backgroundColor: "#F2F2F2",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end", // 하단 정렬
  },
  pandaPlaceholder: {
    fontSize: "150px", // 폰트 사이즈도 반응형이면 좋겠지만 일단 줄임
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
    justifyContent: "flex-end",
    marginTop: "-6px",
    marginBottom: "6px",
    paddingRight: "20px",
    flexShrink: 0,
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
    flexShrink: 0,
    marginTop: "auto",
    paddingBottom: "0px",
  },
  reportButton: {
    backgroundColor: "#50483D99",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "40px",
    padding: "15px 45px",
    fontSize: "24px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "20px",
    cursor: "pointer",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
  reportIcon: {
    fontSize: "32px",
  },
  uploadButton: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    width: "100%",
    height: "100%",
    color: "#7A766F",
    border: "2px dashed #C7C7C7",
    borderRadius: "50%",
    backgroundColor: "#F9F9F9",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "600",
  },
  uploadIcon: {
    fontSize: "28px",
  },
  imageClickable: {
    width: "100%",
    height: "100%",
    display: "block",
    borderRadius: "50%",
    overflow: "hidden",
    cursor: "pointer",
  },
};

export default ParentMainPage;
