import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
import glassesIcon from "../assets/Glasses.png";
import treeFillIcon from "../assets/Tree_fill.png";

const ChildrenMainPage = () => {
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const [children, setChildren] = useState<ChildData[]>([]);
  const [selectedChild, setSelectedChild] = useState<ChildData | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 아이 목록 조회
        const childRes = await childApi.getChildren();
        if (childRes.code === "SUCCESS") {
          setChildren(childRes.data);
          if (childRes.data.length > 0) {
            // 첫 번째 아이를 기본으로 선택 (추후 선택 로직 필요 시 변경)
            setSelectedChild(childRes.data[0]);
          }
        }

        // 내 정보 조회 (마일리지 등)
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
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
    <div style={styles.container}>
      {/* 헤더 */}
      <div style={styles.header}>
        {/* 왼쪽 위: 부모모드 전환 버튼 */}
        <div
          style={styles.modeSwitchBtn}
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
          <span style={styles.modeSwitchText}>부모모드</span>
        </div>

        {/* 중앙: 로고 */}
        <img src="/Logo_groo.png" alt="Groo" style={styles.logoImg} />

        {/* 오른쪽 위: 마일리지 표시 (ParentMainPage와 동일) */}
        <div style={styles.profileWrapper}>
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

      {/* 메인 컨텐츠 영역 */}
      <div style={styles.content}>
        {/* 날짜 및 이름 */}
        <div style={styles.titleSection}>
          <span style={styles.dateBadge}>{dateString}</span>
          <div style={styles.childNameWrapper}>
            <span style={styles.childName}>쑥쑥이</span>
          </div>
        </div>

        {/* 캐릭터 이미지 */}
        <div style={styles.characterSection}>
          {/* 캐릭터가 있으면 avatarUrl, 없으면 임시 이미지(나무 등) */}
          {selectedChild?.avatarUrl ? (
            <img
              src={selectedChild.avatarUrl}
              alt="Character"
              style={styles.characterImage}
            />
          ) : (
            // 임시 나무 캐릭터 (첨부 이미지와 유사한 느낌의 placeholder 또는 이미지)
            // 실제 리소스가 없으므로 텍스트나 기본 도형으로 대체하거나 public 아이콘 사용
            <div style={styles.defaultCharacter}>🌳</div>
          )}
        </div>

        {/* 하단 버튼 영역 */}
        <div style={styles.buttonGroup}>
          <button
            style={styles.actionButton}
            onClick={() => alert("준비 중입니다.")}
          >
            <img
              src={glassesIcon}
              alt="꾸며주기"
              style={styles.buttonIconImg}
            />
            쑥쑥이 꾸며주기
          </button>
          <button
            style={styles.actionButton}
            onClick={() => navigate("/chat/child")}
          >
            <img
              src={treeFillIcon}
              alt="대화하기"
              style={styles.buttonIconImg}
            />
            쑥쑥이랑 대화하기
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#FFFFFF",
    minHeight: "100vh",
    padding: "0 20px",
    fontFamily: "'NanumSquareNeo', sans-serif",
    width: "100%",
    maxWidth: "450px",
    margin: "0 auto",
    position: "relative" as const,
    display: "flex",
    flexDirection: "column" as const,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "10px",
    marginBottom: "40px",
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
  mileageText: {
    fontSize: "14px",
    fontWeight: "bold",
    color: "#A5B68D",
    marginRight: "8px",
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
  content: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    // justifyContent: "space-between", // 위아래 분배
    paddingBottom: "40px",
  },
  titleSection: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    gap: "20px",
    marginBottom: "40px",
  },
  dateBadge: {
    backgroundColor: "#E4EFE7",
    color: "#5D8E6C",
    padding: "10px 25px",
    borderRadius: "30px",
    fontSize: "22px",
    fontWeight: "bold",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  childNameWrapper: {
    display: "flex",
    alignItems: "center",
    borderBottom: "4px solid #5D8E6C",
    paddingBottom: "5px",
  },
  childName: {
    fontSize: "37px",
    fontWeight: "900",
    color: "#5D8E6C",
  },
  characterSection: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginBottom: "40px",
  },
  characterImage: {
    width: "80%",
    maxWidth: "300px",
    objectFit: "contain" as const,
  },
  defaultCharacter: {
    fontSize: "150px",
  },
  buttonGroup: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "15px",
    width: "80%",
  },
  actionButton: {
    backgroundColor: "#87BD9490", // 쑥색 계열
    color: "#FFFFFF",
    padding: "15px 0",
    borderRadius: "20px",
    border: "none",
    fontSize: "18px",
    fontWeight: "bold",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  },
  buttonIconImg: {
    width: "24px",
    height: "24px",
    objectFit: "contain" as const,
  },
};

export default ChildrenMainPage;
