import React from "react";
<<<<<<< HEAD

const ChildrenMainPage = () => {
=======
import { useNavigate } from "react-router-dom";

const ChildrenMainPage = () => {
  const navigate = useNavigate();

>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
  return (
    <div
      style={{
        padding: "20px",
        textAlign: "center",
        backgroundColor: "#FFF9C4",
        minHeight: "100vh",
<<<<<<< HEAD
=======
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
      }}
    >
      <h1>아이 모드 메인</h1>
      <p>우리 아이를 위한 즐거운 공간입니다! 🎈</p>
<<<<<<< HEAD
=======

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
>>>>>>> a7a92d62ac46b211302d5a85b25db03da7dce1e2
    </div>
  );
};

export default ChildrenMainPage;
