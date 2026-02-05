import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const SettingsPage = () => {
  const navigate = useNavigate();
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(true);

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-nanum max-w-[450px] mx-auto">
      {/* 헤더 */}
      <div className="bg-white p-5 flex items-center">
        <button onClick={() => navigate(-1)} className="mr-4">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-lg font-bold">환경설정</h1>
      </div>

      <div className="p-5">
        {/* 알림설정 */}
        <div className="bg-white rounded-2xl p-5 mb-5">
          <h2 className="text-lg font-bold mb-2">알림설정</h2>
          <p className="text-sm text-gray-500 mb-4">
            지금 사기에 필요한 다양한정보와
            <br />
            새로운 이벤트, 쿠폰 소식들을 보내드려요
          </p>
          <div className="flex items-center justify-between">
            <span className="text-sm">알림 수신</span>
            <button
              onClick={() => setIsNotificationEnabled(!isNotificationEnabled)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                isNotificationEnabled ? "bg-[#52C41A]" : "bg-gray-300"
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  isNotificationEnabled ? "translate-x-6" : ""
                }`}
              ></div>
            </button>
          </div>
        </div>

        {/* 약관 및 정책 */}
        <div className="bg-white rounded-2xl p-5 mb-5">
          <h2 className="text-lg font-bold mb-4">약관 및 정책</h2>
          <div className="space-y-3">
            <div
              className="py-3 cursor-pointer"
              onClick={() => navigate("/policy")}
            >
              <span className="text-sm">이용약관</span>
            </div>
            <div
              className="py-3 cursor-pointer"
              onClick={() => navigate("/policy")}
            >
              <span className="text-sm">개인정보처리방침</span>
            </div>
            <div
              className="py-3 cursor-pointer"
              onClick={() => navigate("/policy")}
            >
              <span className="text-sm">커뮤니티 이용약관</span>
            </div>
          </div>
        </div>

        {/* 계정 관리 */}
        <div className="bg-white rounded-2xl p-5">
          <h2 className="text-lg font-bold mb-4">계정 관리</h2>
          <div className="space-y-3">
            <div
              className="py-3 cursor-pointer"
              onClick={() => {
                if (window.confirm("로그아웃 하시겠습니까?")) {
                  navigate("/login");
                }
              }}
            >
              <span className="text-sm">로그아웃</span>
            </div>
            <div
              className="py-3 cursor-pointer"
              onClick={() => navigate("/profile")}
            >
              <span className="text-sm">탈퇴하기</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
