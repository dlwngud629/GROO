import React from "react";
import { useNavigate } from "react-router-dom";

const ProfileEditPage = () => {
  const navigate = useNavigate();

  return (
    <div className="p-5 text-center">
      <h1>정보 수정 페이지</h1>
      <p>내용은 곧 업데이트될 예정입니다.</p>
      <button
        onClick={() => navigate(-1)}
        className="mt-5 px-5 py-2.5 bg-[#A5B68D] text-white border-none rounded-lg cursor-pointer"
      >
        뒤로 가기
      </button>
    </div>
  );
};

export default ProfileEditPage;
