import React from "react";
import { useNavigate } from "react-router-dom";

const ProfileEditPage = () => {
  const navigate = useNavigate();

  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h1>정보 수정 페이지</h1>
      <p>내용은 곧 업데이트될 예정입니다.</p>
      <button 
        onClick={() => navigate(-1)}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          backgroundColor: "#A5B68D",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        뒤로 가기
      </button>
    </div>
  );
};

export default ProfileEditPage;
