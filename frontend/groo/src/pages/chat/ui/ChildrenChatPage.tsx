import React from "react";
import BottomNav from "../../../widgets/BottomNav/ui/BottomNav";

const ChatPage = () => {
  return (
    <div style={styles.container}>
      <h1>AI 챗봇 페이지</h1>
      <p>AI 챗봇 기능이 곧 업데이트될 예정입니다. 🤖</p>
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

export default ChatPage;
