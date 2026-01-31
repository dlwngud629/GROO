import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../../../widgets/BottomNav/ui/BottomNav";
import treeBasic from "../../chat/assets/tree_basic.png";
import { reportApi } from "../../../shared/api/report";
import type { ReportSummary } from "../../../shared/api/report";

const DailyReportPage = () => {
  const navigate = useNavigate();
  const [reportData, setReportData] = useState<ReportSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setIsLoading(true);
        // 실제로는 현재 날짜를 YYYY-MM-DD 형식으로 보낼 수 있습니다.
        const response = await reportApi.getDailyReport("2026-01-30");
        if (response.code === "SUCCESS") {
          setReportData(response.data);
        }
      } catch (error) {
        console.error("데일리 리포트 로딩 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, []);

  if (isLoading || !reportData) {
    return <div style={styles.container}>로딩 중...</div>;
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backButton}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#5D5A54" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <div style={styles.dateText}>{reportData.date}</div>
        <div style={{ width: "24px" }}></div>
      </div>

      <div style={styles.scrollContent}>
        {/* Title Section */}
        <div style={styles.titleSection}>
          <div style={styles.titleBadge}>오늘의 리포트</div>
        </div>

        {/* Main Report Card */}
        <div style={styles.reportCard}>
          <div style={styles.imageContainer}>
            <img src={treeBasic} alt="tree" style={styles.treeImage} />
          </div>
          <div style={styles.statusText}>
            오늘 <span style={styles.highlightName}>{reportData.childName}</span>(이)는
          </div>
          <div style={styles.statusValue}>{reportData.status}</div>
          
          {/* Monthly Report Button moved inside reportCard */}
          <button style={styles.monthlyButton} onClick={() => navigate("/report/monthly")}>
            전체 리포트 보러가기
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: "8px" }}>
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </button>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryContainer}>
            <div style={styles.keywordContainer}>
              {reportData.keywords.map((kw, idx) => (
                <span key={idx} style={styles.keywordBadge}>{kw}</span>
              ))}
            </div>
            <div style={styles.divider}></div>
            <div style={styles.insightTitle}>💡 아이의 마음 들여다보기</div>
            <div style={styles.insightText}>{reportData.insight}</div>
            <div style={styles.divider}></div>
            <div style={styles.tipText}>"{reportData.tip}"</div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#FFFFFF", // 메인 페이지와 동일하게 흰색으로 변경
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column" as const,
    fontFamily: "'NanumSquareNeo', sans-serif",
    maxWidth: "450px",
    margin: "0 auto",
    position: "relative" as const,
    paddingBottom: "80px", // BottomNav 공간
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "15px 20px",
    backgroundColor: "transparent",
    height: "60px", // 헤더 높이 고정
  },
  backButton: {
    background: "#D9D9D9",
    border: "none",
    borderRadius: "50%",
    width: "32px", // MonthlyReportPage와 동일하게 32px로 복구
    height: "32px", // MonthlyReportPage와 동일하게 32px로 복구
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: "white",
  },
  dateText: {
    fontSize: "16px", // MonthlyReportPage 스타일과 맞춤
    fontWeight: "bold",
    color: "#A5B68D",
  },
  scrollContent: {
    flex: 1,
    overflowY: "auto" as const,
    padding: "15px 20px 15px 20px", // 상단 패딩을 15px로 늘려 헤더와 여백 확보
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
  },
  titleSection: {
    width: "100%",
    backgroundColor: "#F2F2F2",
    padding: "10px 0", // 패딩 축소
    textAlign: "center" as const,
    borderRadius: "8px 8px 0 0",
    marginBottom: "-1px",
    border: "1px solid #E0E0E0",
  },
  titleBadge: {
    fontSize: "15px", // 폰트 크기 약간 축소
    fontWeight: "bold",
    color: "#4A4A4A",
  },
  reportCard: {
    width: "100%",
    backgroundColor: "#F2F2F2",
    borderRadius: "0 0 8px 8px",
    padding: "20px 15px", // 패딩 축소
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    border: "1px solid #E0E0E0",
    borderTop: "none",
    marginBottom: "12px", // 간격 축소
  },
  summaryCard: {
    width: "100%",
    backgroundColor: "#F2F2F2",
    borderRadius: "8px",
    padding: "15px", // 패딩 축소
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    border: "1px solid #E0E0E0",
    marginBottom: "15px", // 간격 축소
  },
  imageContainer: {
    width: "100px", // 크기 축소
    height: "100px", // 크기 축소
    borderRadius: "50%",
    backgroundColor: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "4px solid #A5B68D", // 두께 약간 축소
    marginBottom: "15px", // 간격 축소
  },
  treeImage: {
    width: "65px", // 크기 축소
    height: "65px", // 크기 축소
    objectFit: "contain" as const,
  },
  statusText: {
    fontSize: "16px", // 폰트 크기 약간 축소
    color: "#4A4A4A",
    marginBottom: "5px", // 간격 축소
  },
  highlightName: {
    color: "#A5B68D",
    fontWeight: "bold",
  },
  statusValue: {
    fontSize: "22px", // 폰트 크기 약간 축소
    fontWeight: "bold",
    color: "#A5B68D",
    marginBottom: "15px", // 간격 축소
  },
  summaryContainer: {
    width: "100%",
    textAlign: "left" as const,
  },
  keywordContainer: {
    display: "flex",
    justifyContent: "center",
    gap: "6px", // 간격 축소
    flexWrap: "wrap" as const,
    marginBottom: "3px", // 간격 축소
  },
  keywordBadge: {
    backgroundColor: "#FFFFFF",
    color: "#A5B68D",
    padding: "3px 10px", // 패딩 축소
    borderRadius: "15px",
    fontSize: "11px", // 폰트 크기 약간 축소
    fontWeight: "bold",
    border: "1px solid #A5B68D",
  },
  insightTitle: {
    fontSize: "13px", // 폰트 크기 약간 축소
    fontWeight: "bold",
    color: "#5D5A54",
    marginBottom: "8px", // 간격 축소
    textAlign: "center" as const,
  },
  insightText: {
    fontSize: "12px", // 폰트 크기 약간 축소
    color: "#4A4A4A",
    lineHeight: "1.5", // 행간 약간 축소
    wordBreak: "keep-all" as const,
  },
  divider: {
    margin: "10px 0", // 간격 축소
    borderBottom: "1px dashed #DDD",
  },
  tipText: {
    fontSize: "11px", // 폰트 크기 약간 축소
    color: "#888",
    fontStyle: "italic",
    textAlign: "center" as const,
  },
  monthlyButton: {
    backgroundColor: "#7A766F",
    border: "none",
    borderRadius: "20px",
    padding: "10px 20px", // 패딩 축소
    fontSize: "13px", // 폰트 크기 약간 축소
    color: "white",
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
    marginTop: "15px", // 간격 축소
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
};

export default DailyReportPage;
