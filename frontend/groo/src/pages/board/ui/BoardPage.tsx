import React from "react";
import BottomNav from "../../../widgets/BottomNav/ui/BottomNav";

const BoardPage = () => {
  return (
    <div style={styles.container}>
      <h1>커뮤니티 페이지</h1>
      <p>커뮤니티 기능이 곧 업데이트될 예정입니다. 👥</p>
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

export default BoardPage;
