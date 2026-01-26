import React from "react";

const LoginPage = () => {
  return (
    <div className="fixed inset-0 flex flex-col bg-white px-10 overflow-hidden touch-none">
      {/* 1. 중앙 나무 밑동 로고 */}
      <div className="flex-1 flex items-center justify-center">
        <img src="/로고이미지.png" alt="Groo Logo" className="w-[140px]" />
      </div>

      {/* 2. 로그인 버튼 영역 */}
      <div className="mb-20">
        {/* 카카오 로그인 버튼 */}
        <button className="w-full h-[54px] rounded-xl border-none text-white text-base font-semibold flex items-center justify-center cursor-pointer shadow-[0_4px_10px_rgba(0,0,0,0.15)] bg-[#4A443F]">
          <span className="mr-2.5 text-xl">💬</span>
          카카오톡으로 시작하기
        </button>

        {/* 이메일 로그인 버튼 */}
        <button className="w-full h-[54px] rounded-xl border-none text-white text-base font-semibold flex items-center justify-center cursor-pointer shadow-[0_4px_10px_rgba(0,0,0,0.15)] bg-[#5D564E] mt-3">
          <span className="mr-2.5 text-xl">✉️</span>
          이메일로 시작하기
        </button>
      </div>

      {/* 3. 최하단 Groo 글자 로고 */}
      <div className="pb-10 flex justify-center">
        <img src="/Groo이미지.png" alt="Groo" className="w-[90px]" />
      </div>
    </div>
  );
};

export default LoginPage;
