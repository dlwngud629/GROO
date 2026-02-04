import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../../../widgets/BottomNav/ui/BottomNav";
import treeBasic from "../../chat/assets/tree_basic.png";
import { reportApi } from "../../../shared/api/report";
import type { ReportItem } from "../../../shared/api/report";
import { useAuthStore } from "../../../entities/user/model/store";
import emotion1 from "../assets/emotion1.png";
import emotion2 from "../assets/emotion2.png";
import emotion3 from "../assets/emotion3.png";
import emotion4 from "../assets/emotion4.png";
import emotion5 from "../assets/emotion5.png";

const MonthlyReportPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState(new Date().getDate());
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);
  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(
    (new Date().getMonth() + 1).toString().padStart(2, "0"),
  );
  const [selectedYear, setSelectedYear] = useState(
    new Date().getFullYear().toString(),
  );

  const [monthlyReports, setMonthlyReports] = useState<ReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const months = Array.from({ length: 12 }, (_, i) =>
    (i + 1).toString().padStart(2, "0"),
  );
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) =>
    (currentYear - 2 + i).toString(),
  );

  useEffect(() => {
    const fetchMonthlyReport = async () => {
      if (!user?.memberId) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await reportApi.getReportsByMember(user.memberId);
        if (response.code === "SUCCESS") {
          // 선택된 년/월에 해당하는 리포트만 필터링
          const filteredReports = response.data.items.filter((report) => {
            const reportDate = new Date(report.reportDate);
            return (
              reportDate.getFullYear().toString() === selectedYear &&
              (reportDate.getMonth() + 1).toString().padStart(2, "0") ===
                selectedMonth
            );
          });
          setMonthlyReports(filteredReports);
        }
      } catch (error) {
        console.error("먼슬리 리포트 로딩 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMonthlyReport();
  }, [selectedYear, selectedMonth, user]);

  // 특정 날짜의 리포트 찾기
  const getReportByDate = (day: number) => {
    return monthlyReports.find((report) => {
      const reportDate = new Date(report.reportDate);
      return reportDate.getDate() === day;
    });
  };

  // 감정 점수에 따른 이미지
  const getEmotionImage = (score: number) => {
    switch (score) {
      case 5:
        return emotion5;
      case 4:
        return emotion4;
      case 3:
        return emotion3;
      case 2:
        return emotion2;
      case 1:
        return emotion1;
      default:
        return emotion3;
    }
  };

  const currentReport = getReportByDate(selectedDate);

  // 임시 데이터
  const days = Array.from({ length: 31 }, (_, i) => i + 1);
  const reportData = {
    month: `${selectedMonth}월`,
    year: selectedYear,
  };

  if (isLoading) {
    return <div style={styles.container}>로딩 중...</div>;
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backButton}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#5D5A54"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <div style={styles.headerTitle}>
          <div style={styles.yearSelectorContainer}>
            <div
              style={styles.yearTextWrapper}
              onClick={() => setIsYearDropdownOpen(!isYearDropdownOpen)}
            >
              <span style={styles.yearText}>{reportData.year}</span>
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#4A4A4A"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  marginLeft: "3px",
                  transform: isYearDropdownOpen
                    ? "rotate(180deg)"
                    : "rotate(0deg)",
                  transition: "transform 0.2s",
                }}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
            {isYearDropdownOpen && (
              <div style={styles.yearDropdown}>
                {years.map((y) => (
                  <div
                    key={y}
                    style={{
                      ...styles.yearItem,
                      backgroundColor:
                        selectedYear === y ? "#F2F2F2" : "transparent",
                      fontWeight: selectedYear === y ? "bold" : "normal",
                    }}
                    onClick={() => {
                      setSelectedYear(y);
                      setIsYearDropdownOpen(false);
                    }}
                  >
                    {y}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={styles.monthSelectorContainer}>
            <div
              style={styles.monthTextWrapper}
              onClick={() => setIsMonthDropdownOpen(!isMonthDropdownOpen)}
            >
              <span style={styles.monthText}>{reportData.month}</span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#4A4A4A"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  marginLeft: "4px",
                  transform: isMonthDropdownOpen
                    ? "rotate(180deg)"
                    : "rotate(0deg)",
                  transition: "transform 0.2s",
                }}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>

            {isMonthDropdownOpen && (
              <div style={styles.monthDropdown}>
                {months.map((m) => (
                  <div
                    key={m}
                    style={{
                      ...styles.monthItem,
                      backgroundColor:
                        selectedMonth === m ? "#F2F2F2" : "transparent",
                      fontWeight: selectedMonth === m ? "bold" : "normal",
                    }}
                    onClick={() => {
                      setSelectedMonth(m);
                      setIsMonthDropdownOpen(false);
                    }}
                  >
                    {m}월
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <button style={styles.searchButton}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#7A7A7A"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </button>
      </div>

      <div style={styles.scrollContent}>
        {/* Calendar Grid (Simplified) */}
        <div style={styles.calendarContainer}>
          <div style={styles.calendarHeader}>
            {["월", "화", "수", "목", "금", "토", "일"].map((d) => (
              <div key={d} style={styles.calendarDayLabel}>
                {d}
              </div>
            ))}
          </div>
          <div style={styles.calendarGrid}>
            {/* 1월 시작 요일 맞추기 위한 빈 칸들 (예시) */}
            <div style={styles.calendarDayEmpty}>29</div>
            <div style={styles.calendarDayEmpty}>30</div>
            <div style={styles.calendarDayEmpty}>31</div>
            {days.map((day) => {
              const dayReport = getReportByDate(day);
              return (
                <div
                  key={day}
                  style={{
                    ...styles.calendarDay,
                    backgroundColor:
                      selectedDate === day ? "#5D5A54" : "transparent",
                    color: selectedDate === day ? "white" : "#4A4A4A",
                  }}
                  onClick={() => setSelectedDate(day)}
                >
                  {day}
                  {/* 상태 아이콘 - 리포트가 있으면 emotion 이미지 표시 */}
                  {dayReport && (
                    <img
                      src={getEmotionImage(dayReport.emotionScore)}
                      alt="emotion"
                      style={styles.statusIcon}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Date Report Section */}
        {currentReport ? (
          <div style={styles.reportSection}>
            <div style={styles.reportHeader}>
              <div style={styles.reportHeaderContent}>
                <span style={styles.highlightGreen}>
                  {selectedMonth}월 {selectedDate}일
                </span>
                의 리포트
                <div style={styles.smallImageContainer}>
                  <img
                    src={getEmotionImage(currentReport.emotionScore)}
                    alt="emotion"
                    style={styles.smallTreeImage}
                  />
                </div>
              </div>
            </div>

            <div style={styles.reportCard}>
              <div style={styles.descriptionText}>{currentReport.summary}</div>
            </div>
          </div>
        ) : (
          <div style={styles.noDataText}>해당 날짜의 리포트가 없습니다.</div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#FFFFFF",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column" as const,
    fontFamily: "'NanumBarunGothic', sans-serif",
    maxWidth: "450px",
    margin: "0 auto",
    position: "relative" as const,
    paddingBottom: "80px",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "15px 20px", // DailyReportPage와 동일하게 15px 20px로 조정
    backgroundColor: "transparent",
    height: "60px", // DailyReportPage와 동일하게 높이 고정
  },
  backButton: {
    background: "#D9D9D9", // 더 연한 회색으로 변경
    border: "none",
    borderRadius: "50%",
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: "white",
  },
  headerTitle: {
    textAlign: "center" as const,
    position: "relative" as const,
  },
  monthSelectorContainer: {
    position: "relative" as const,
  },
  yearSelectorContainer: {
    position: "relative" as const,
    marginBottom: "2px",
  },
  yearTextWrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  monthTextWrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  yearText: {
    fontSize: "14px",
    color: "#4A4A4A",
  },
  monthText: {
    fontSize: "20px",
    fontWeight: "bold",
    color: "#4A4A4A",
  },
  yearItem: {
    padding: "8px",
    fontSize: "14px",
    textAlign: "center" as const,
    cursor: "pointer",
    color: "#4A4A4A",
    borderBottom: "1px solid #F0F0F0",
  },
  yearDropdown: {
    position: "absolute" as const,
    top: "100%",
    left: "50%",
    transform: "translateX(-50%)",
    backgroundColor: "#FFFFFF",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    zIndex: 1001,
    marginTop: "2px",
    maxHeight: "150px",
    overflowY: "auto" as const,
    width: "70px",
  },
  monthDropdown: {
    position: "absolute" as const,
    top: "100%",
    left: "50%",
    transform: "translateX(-50%)",
    backgroundColor: "#FFFFFF",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    zIndex: 1000,
    marginTop: "5px",
    maxHeight: "200px",
    overflowY: "auto" as const,
    width: "80px",
  },
  monthItem: {
    padding: "10px",
    fontSize: "16px",
    textAlign: "center" as const,
    cursor: "pointer",
    color: "#4A4A4A",
    borderBottom: "1px solid #F0F0F0",
  },
  searchButton: {
    background: "#D9D9D9", // 더 연한 회색으로 변경
    border: "none",
    borderRadius: "50%",
    width: "32px",
    height: "32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    color: "white",
  },
  scrollContent: {
    flex: 1,
    overflowY: "auto" as const,
    padding: "15px 20px 20px 20px", // 상단 패딩을 15px로 늘려 헤더와 여백 확보
  },
  calendarContainer: {
    border: "1px solid #E0E0E0",
    borderRadius: "8px",
    padding: "10px",
    marginBottom: "30px",
  },
  calendarHeader: {
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    textAlign: "center" as const,
    marginBottom: "10px",
  },
  calendarDayLabel: {
    fontSize: "12px",
    color: "#888",
    padding: "5px 0",
  },
  calendarGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(7, 1fr)",
    gap: "2px",
  },
  calendarDay: {
    aspectRatio: "1/1",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    cursor: "pointer",
    borderRadius: "4px",
    position: "relative" as const,
  },
  calendarDayEmpty: {
    aspectRatio: "1/1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    color: "#DDD",
  },
  statusIcon: {
    width: "14px",
    height: "14px",
    objectFit: "contain" as const,
    marginTop: "2px",
  },
  reportSection: {
    width: "100%",
  },
  reportHeader: {
    width: "100%",
    backgroundColor: "#F2F2F2",
    padding: "8px 0",
    textAlign: "center" as const,
    borderRadius: "8px 8px 0 0",
    fontSize: "16px",
    fontWeight: "bold",
    color: "#4A4A4A",
    border: "1px solid #E0E0E0",
    marginBottom: "-1px",
  },
  reportHeaderContent: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
  },
  smallImageContainer: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    backgroundColor: "white",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #A5B68D",
  },
  smallTreeImage: {
    width: "25px",
    height: "25px",
    objectFit: "contain" as const,
  },
  highlightGreen: {
    color: "#A5B68D", // ParentMainPage의 강조색으로 변경
  },
  reportCard: {
    width: "100%",
    backgroundColor: "#F2F2F2",
    borderRadius: "0 0 8px 8px",
    padding: "20px 15px",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    border: "1px solid #E0E0E0",
    borderTop: "none",
    marginBottom: "15px",
  },
  descriptionText: {
    fontSize: "14px",
    color: "#4A4A4A",
    lineHeight: "1.6",
    textAlign: "center" as const,
    wordBreak: "keep-all" as const,
    padding: "0 10px",
  },
  noDataText: {
    textAlign: "center" as const,
    color: "#888",
    marginTop: "20px",
    fontSize: "14px",
  },
};

export default MonthlyReportPage;
