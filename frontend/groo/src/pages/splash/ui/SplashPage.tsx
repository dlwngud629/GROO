// src/pages/splash/ui/SplashPage.tsx
import React from "react";

const SplashPage = () => {
  return (
    <div style={styles.container}>
      {/* 나무 밑동 로고 이미지 */}
      <img
        src="/로고이미지.png" // 실제 파일명으로 수정하세요
        alt="Groo Logo"
        style={styles.logoImg}
      />
      {/* Groo 글자 로고 이미지 */}
      <img
        src="/Groo이미지.png" // 실제 파일명으로 수정하세요
        alt="Groo"
        style={styles.logoText}
      />
    </div>
  );
};

// src/pages/splash/ui/SplashPage.tsx

const styles = {
  container: {
    // 💡 화면 전체를 꽉 채우는 가장 확실한 설정
    position: "fixed" as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,

    // 💡 정중앙 정렬 레이아웃
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",

    backgroundColor: "#ffffff",
    zIndex: 9999, // 다른 요소보다 위에 오도록 설정
  },
  logoImg: {
    width: "80px",
    marginBottom: "15px",
  },
  logoText: {
    width: "80px",
  },
};
export default SplashPage;
