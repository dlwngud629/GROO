import React from "react";
import { useNavigate } from "react-router-dom";

const DailyReportPage = () => {
  const navigate = useNavigate();

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backButton}>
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
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 style={styles.title}>데일리 리포트</h1>
        <div style={{ width: "24px" }}></div>
      </div>

      <div style={styles.content}>
        <div style={styles.infoCard}>
          <p style={styles.infoText}>아이별, 날짜별 리포트 내용이 여기에 표시될 예정입니다.</p>
          <p style={styles.subText}>현재 API 연동 준비 중입니다. 📊</p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#FFFFFF",
    minHeight: "100vh",
    padding: "20px",
    fontFamily: "'NanumSquareNeo', sans-serif",
    maxWidth: "450px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "30px",
  },
  backButton: {
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "0",
  },
  title: {
    fontSize: "20px",
    fontWeight: "bold",
    color: "#4A4A4A",
    margin: 0,
  },
  content: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "20px",
  },
  infoCard: {
    backgroundColor: "#F9F9F9",
    borderRadius: "15px",
    padding: "40px 20px",
    textAlign: "center" as const,
    border: "1px dashed #DDD",
  },
  infoText: {
    fontSize: "18px",
    color: "#4A4A4A",
    marginBottom: "10px",
    lineHeight: "1.5",
  },
  subText: {
    fontSize: "14px",
    color: "#888",
  },
};

export default DailyReportPage;
