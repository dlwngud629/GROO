import React from "react";
import BottomNav from "../../../widgets/BottomNav/ui/BottomNav";

const PolicyPage = () => {
  return (
    <div style={styles.container}>
      <h1>지원금 페이지</h1>
      <p>지원금 정보가 곧 업데이트될 예정입니다. 💰</p>
      <BottomNav />
    </div>
  );
};

const styles = {
  container: {
    padding: "20px",
    textAlign: "center" as const,
    backgroundColor: "#FFFFFF",
    minHeight: "100vh",
    fontFamily: "'NanumSquareNeo', sans-serif",
  },
};

export default PolicyPage;
