import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { reportApi } from "../../../shared/api/report";
import type { ReportItem } from "../../../shared/api/report";
import { useAuthStore } from "../../../entities/user/model/store";
import emotion1 from "../../../shared/assets/report/emotion1.png";
import emotion2 from "../../../shared/assets/report/emotion2.png";
import emotion3 from "../../../shared/assets/report/emotion3.png";
import emotion4 from "../../../shared/assets/report/emotion4.png";
import emotion5 from "../../../shared/assets/report/emotion5.png";

const ParentReportPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [reportData, setReportData] = useState<ReportItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      if (!user?.memberId) {
        setError("사용자 정보를 찾을 수 없습니다.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await reportApi.getReportsByMember(user.memberId);

        if (response.code === "SUCCESS") {
          // 가장 최신 리포트 선택 (첫 번째 아이템)
          if (response.data.items && response.data.items.length > 0) {
            setReportData(response.data.items[0]);
          } else {
            setError("리포트가 없습니다.");
          }
        }
      } catch (error: any) {
        console.error("부모 리포트 로딩 실패:", error);
        if (error.response?.data?.code === "MEMBER_NOT_FOUND") {
          setError("존재하지 않는 회원입니다.");
        } else {
          setError("리포트를 불러오는데 실패했습니다.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [user]);

  if (isLoading) {
    return (
      <div className="bg-white min-h-screen flex flex-col font-nanum max-w-[450px] mx-auto relative">
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 border-4 border-[#52C41A] border-t-transparent rounded-full animate-spin"></div>
          <div className="text-[#52C41A] font-medium">
            리포트를 불러오는 중이에요
          </div>
        </div>
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div className="bg-white min-h-screen flex flex-col font-nanum max-w-[450px] mx-auto relative">
        <button
          className="absolute top-[30px] left-5 w-[45px] h-[45px] rounded-full bg-[#52C41A] flex items-center justify-center border-none cursor-pointer shadow-sm z-10"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={28} color="#FFFFFF" strokeWidth={3} />
        </button>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-[#888]">
            {error || "리포트를 찾을 수 없습니다."}
          </div>
        </div>
      </div>
    );
  }

  // 감정 점수에 따른 이미지
  const getEmotionImage = (score: number) => {
    switch (score) {
      case 5:
        return emotion5;
      case 4:
        return emotion4;
      case 3:
        return emotion3;
      case 2:
        return emotion2;
      case 1:
        return emotion1;
      default:
        return emotion3;
    }
  };

  // 감정 점수에 따른 상태 메시지
  const getEmotionStatus = (score: number) => {
    if (score === 5) return "매우 좋았어요 😆";
    if (score === 4) return "좋았어요 😊";
    if (score === 3) return "보통이었어요 😐";
    if (score === 2) return "조금 힘들었어요 😔";
    return "많이 힘들었어요 😢";
  };

  // 날짜 포맷팅 (YYYY-MM-DD -> MM월 DD일)
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
  };

  return (
    <div className="bg-white min-h-screen flex flex-col font-nanum max-w-[450px] mx-auto relative">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-[15px] bg-transparent h-[60px]">
        <button
          className="w-[45px] h-[45px] rounded-full bg-[#52C41A] flex items-center justify-center border-none cursor-pointer shadow-sm"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={28} color="#FFFFFF" strokeWidth={3} />
        </button>
        <div className="text-base font-bold text-[#52C41A]">
          {formatDate(reportData.reportDate)}
        </div>
        <div className="w-[45px]"></div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-[15px] flex flex-col items-center">
        {/* Title Section */}
        <div className="w-full bg-[#F2F2F2] py-2.5 text-center rounded-t-lg -mb-px border border-[#E0E0E0]">
          <div className="text-[15px] font-bold text-[#4A4A4A]">
            부모의 리포트
          </div>
        </div>

        {/* Main Report Card */}
        <div className="w-full bg-[#F2F2F2] rounded-b-lg py-5 px-[15px] flex flex-col items-center border border-[#E0E0E0] border-t-0 mb-3">
          <div className="w-[100px] h-[100px] rounded-full bg-white flex items-center justify-center border-4 border-transparent mb-[15px]">
            <img
              src={getEmotionImage(reportData.emotionScore)}
              alt="emotion"
              className="w-[80px] h-[80px] object-contain"
            />
          </div>
          <div className="text-base text-[#4A4A4A] mb-[5px]">오늘 하루는</div>
          <div className="text-[22px] font-bold text-[#52C41A] mb-[15px]">
            {getEmotionStatus(reportData.emotionScore)}
          </div>

          {/* Monthly Report Button */}
          <button
            className="bg-[#7A766F] border-none rounded-[20px] py-2.5 px-5 text-[13px] text-white flex items-center cursor-pointer mt-[15px] shadow-sm"
            onClick={() => navigate("/report/monthly")}
          >
            전체 리포트 보러가기
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ml-2"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </button>
        </div>

        {/* Summary Sections */}
        <div className="w-full flex flex-col gap-4 mb-10">
          {/* 리포트 요약 */}
          <div className="bg-[#EEF2FF] rounded-2xl p-5 border border-[#E0E7FF] shadow-sm">
            <h3 className="text-sm font-bold text-[#4338CA] mb-3 flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">
                📝
              </span>
              리포트 요약
            </h3>
            <div className="text-sm text-[#374151] leading-relaxed font-medium">
              {reportData.summary}
            </div>
          </div>

          {/* 추천 게시글 */}
          {reportData.topPost && (
            <div className="bg-[#FDF2F8] rounded-2xl p-5 border border-[#FCE7F3] shadow-sm">
              <h3 className="text-sm font-bold text-[#BE185D] mb-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">
                  🌟
                </span>
                추천 게시글
              </h3>
              <div className="text-sm text-[#374151] leading-relaxed font-medium">
                {reportData.topPost}
              </div>
            </div>
          )}

          {/* 일정 안내 */}
          {reportData.event && (
            <div className="bg-[#F0FDF4] rounded-2xl p-5 border border-[#DCFCE7] shadow-sm">
              <h3 className="text-sm font-bold text-[#15803D] mb-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">
                  📅
                </span>
                일정 안내
              </h3>
              <div className="text-sm text-[#374151] leading-relaxed font-medium">
                {reportData.event}
              </div>
            </div>
          )}

          {/* 혜택 정보 */}
          {reportData.subsidy && (
            <div className="bg-[#FFF7ED] rounded-2xl p-5 border border-[#FFEDD5] shadow-sm">
              <h3 className="text-sm font-bold text-[#C2410C] mb-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">
                  💰
                </span>
                혜택 정보
              </h3>
              <div className="text-sm text-[#374151] leading-relaxed font-medium">
                {reportData.subsidy}
              </div>
              {reportData.subsidyUrl && (
                <a
                  href={reportData.subsidyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#EA580C] underline mt-3 inline-block font-bold"
                >
                  자세히 보기
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ParentReportPage;
