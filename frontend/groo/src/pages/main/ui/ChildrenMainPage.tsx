import React from "react";
import { useNavigate } from "react-router-dom";

const ChildrenMainPage = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        padding: "20px",
        textAlign: "center",
        backgroundColor: "#FFF9C4",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <h1>아이 모드 메인</h1>
      <p>우리 아이를 위한 즐거운 공간입니다! 🎈</p>

      <button
        onClick={() => navigate("/main/parent")}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          fontSize: "16px",
          borderRadius: "10px",
          border: "none",
          backgroundColor: "#A5B68D",
          color: "white",
          cursor: "pointer",
        }}
      >
        부모 모드로 돌아가기
      </button>
    </div>
  );
};

export default ChildrenMainPage;
