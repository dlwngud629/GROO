import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, Smile } from "lucide-react";
import BottomNav from "../../../widgets/BottomNav/ui/BottomNav";
import { reportApi } from "../../../shared/api/report";
import type { ReportItem } from "../../../shared/api/report";
import { useAuthStore } from "../../../entities/user/model/store";
import Button from "../../../shared/ui/Button/Button";
import Modal from "../../../shared/ui/Modal/Modal";
import emotion1 from "../../../shared/assets/report/emotion1.png";
import emotion2 from "../../../shared/assets/report/emotion2.png";
import emotion3 from "../../../shared/assets/report/emotion3.png";
import emotion4 from "../../../shared/assets/report/emotion4.png";
import emotion5 from "../../../shared/assets/report/emotion5.png";

const DailyReportPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const [reportData, setReportData] = useState<ReportItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAlertModal, setIsAlertModal] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/main/parent", { replace: true });
  };

  useEffect(() => {
    const fetchReport = async () => {
      if (!user?.memberId) {
        const message = "사용자 정보를 찾을 수 없습니다.";
        setError(message);
        setAlertMessage(message);
        setIsAlertModal(true);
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
        console.error("데일리 리포트 로딩 실패:", error);
        if (error.response?.data?.code === "MEMBER_NOT_FOUND") {
          const message = "존재하지 않는 회원입니다.";
          setError(message);
          setAlertMessage(message);
          setIsAlertModal(true);
        } else {
          const message = "리포트를 불러오는데 실패했습니다.";
          setError(message);
          setAlertMessage(message);
          setIsAlertModal(true);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [user]);

  if (isLoading) {
    return (
      <div
        className={`min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto relative pb-20 ${
          isNightMode ? "bg-transparent text-[#ECF2FF]" : "bg-white"
        }`}
      >
        <div className="flex-1 flex items-center justify-center">
          <div className={isNightMode ? "text-[#C8D5FF]" : "text-[#A5B68D]"}>로딩 중...</div>
        </div>
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div
        className={`min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto relative pb-20 ${
          isNightMode ? "bg-transparent text-[#ECF2FF]" : "bg-white"
        }`}
      >
        <header
          className={`p-5 backdrop-blur-md h-[60px] flex items-center shrink-0 border-b sticky top-0 z-50 relative ${
            isNightMode ? "bg-[#2D376D]/88 border-[#6D7DBA]/50" : "bg-white/50 border-[#EADFC8]/30"
          }`}
        >
          <button
            onClick={handleBack}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90 z-10 focus-visible:outline-none ${
              isNightMode
                ? "hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#AFC1F2]"
                : "hover:bg-white/50 focus-visible:ring-2 focus-visible:ring-[#A3C68C]/40"
            }`}
            aria-label="뒤로가기"
          >
            <ArrowLeft size={24} className={isNightMode ? "text-[#ECF2FF]" : "text-[#5D564E]"} strokeWidth={2.5} />
          </button>
          <h1
            className={`absolute left-1/2 -translate-x-1/2 text-lg font-black tracking-tight opacity-90 pointer-events-none ${
              isNightMode ? "text-[#ECF2FF]" : "text-[#5D564E]"
            }`}
          >
            오늘의 리포트
          </h1>
          <div className="w-10 h-10" aria-hidden />
        </header>
        <div className="flex-1 flex items-center justify-center">
          <div className={isNightMode ? "text-[#D1DBFF]" : "text-[#888]"}>
            {error || "리포트를 찾을 수 없습니다."}
          </div>
        </div>
        <BottomNav />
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
    if (score === 5) return "매우 좋았어요 😊";
    if (score === 4) return "좋았어요 🙂";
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
    <div
      className={`min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto relative pb-24 ${
        isNightMode ? "bg-transparent text-[#ECF2FF]" : "bg-[#F9F5F0]"
      }`}
    >
      <Modal isOpen={isAlertModal} message={alertMessage} onClose={() => setIsAlertModal(false)} />

      {/* Header */}
      <header
        className={`p-5 backdrop-blur-md flex items-center shrink-0 border-b sticky top-0 z-50 relative ${
          isNightMode ? "bg-[#2D376D]/88 border-[#6D7DBA]/50" : "bg-white/50 border-[#EADFC8]/30"
        }`}
        style={{ 
          height: "calc(60px + var(--safe-area-top))",
          paddingTop: "var(--safe-area-top)"
        }}
      >
        <button 
          onClick={handleBack} 
          className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90 z-10 focus-visible:outline-none ${
            isNightMode
              ? "hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#AFC1F2]"
              : "hover:bg-white/50 focus-visible:ring-2 focus-visible:ring-[#A3C68C]/40"
          }`}
          aria-label="뒤로가기"
        >
          <ArrowLeft size={24} className={isNightMode ? "text-[#ECF2FF]" : "text-[#5D564E]"} strokeWidth={2.5} />
        </button>
        <h1
          className={`absolute left-1/2 -translate-x-1/2 text-lg font-black tracking-tight opacity-90 pointer-events-none ${
            isNightMode ? "text-[#ECF2FF]" : "text-[#5D564E]"
          }`}
        >
          오늘의 리포트
        </h1>
        <div className="w-10 h-10" aria-hidden />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Main Emotion Card */}
        <section className={`rounded-[40px] p-8 shadow-sm border flex flex-col items-center mb-6 relative overflow-hidden ${isNightMode ? "bg-[#ECEFF7]/95 border-white/70" : "bg-white border-white"}`}>
          <div className={`absolute top-0 left-0 w-full h-2 ${isNightMode ? "bg-[#6E81C8]/25" : "bg-[#A3C68C]/10"}`} />
          
          <div className="relative mb-6">
            <div className={`absolute inset-0 rounded-full blur-2xl scale-125 animate-pulse ${isNightMode ? "bg-[#6F84D8]/20" : "bg-[#F4A261]/10"}`} />
            <div className={`w-28 h-28 rounded-full flex items-center justify-center border-4 shadow-lg relative z-10 ${isNightMode ? "bg-white border-[#DCE4FF]" : "bg-[#FDFCFB] border-white"}`}>
              <img
                src={getEmotionImage(reportData.emotionScore)}
                alt="emotion"
                className="w-20 h-20 object-contain"
              />
            </div>
          </div>

          <p className={`text-[11px] font-black tracking-widest mb-1 ${isNightMode ? "text-[#6A7085]" : "text-[#8B7E74]"}`}>{formatDate(reportData.reportDate)} 기준</p>
          <h2 className={`text-2xl font-black mb-8 ${isNightMode ? "text-[#2D3039]" : "text-[#5D564E]"}`}>
            {getEmotionStatus(reportData.emotionScore)}
          </h2>

          <Button
            variant="secondary"
            size="md"
            onClick={() => navigate("/report/monthly")}
            className={
              isNightMode
                ? "bg-[#5167B5] shadow-lg shadow-[#5167B5]/35 text-white border-none hover:bg-[#5C73C6] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AFC1F2]"
                : "bg-[#A3C68C] shadow-lg shadow-[#A3C68C]/20 text-white border-none hover:bg-[#8FB076] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3C68C]/40"
            }
            rightIcon={<ChevronRight size={16} strokeWidth={3} />}
          >
            월간 리포트 보기
          </Button>
        </section>

        {/* Details Section - Sticky Note Style */}
        <div className="space-y-4">
          <div
            className={`rounded-[32px] p-6 shadow-sm border relative group transition-all duration-200 ${
              isNightMode
                ? "bg-[#ECEFF7]/95 border-white/70 hover:bg-[#F3F6FF]/95 hover:shadow-[0_10px_20px_rgba(20,34,75,0.2)]"
                : "bg-white border-white hover:rotate-1 hover:-translate-y-[1px] hover:shadow-md"
            }`}
          >
            <div className={`absolute top-4 right-6 w-8 h-8 rounded-full flex items-center justify-center ${isNightMode ? "bg-[#DDE5FF] text-[#5C6FAF]" : "bg-[#FFF0E3] text-[#F4A261]"}`}>
              <Smile size={20} strokeWidth={2.5} />
            </div>
            <h3 className={`text-[11px] font-black tracking-widest mb-3 opacity-70 ${isNightMode ? "text-[#6477BB]" : "text-[#A3C68C]"}`}>오늘의 요약</h3>
            <p className={`text-[15px] leading-relaxed font-bold break-keep ${isNightMode ? "text-[#343845]" : "text-[#5D564E]"}`}>
              {reportData.summary}
            </p>
          </div>

          {reportData.topPost && (
            <div
              className={`rounded-[32px] p-6 shadow-sm border transition-all duration-200 ${
                isNightMode
                  ? "bg-[#ECEFF7]/95 border-white/70 hover:bg-[#F3F6FF]/95 hover:shadow-[0_10px_20px_rgba(20,34,75,0.2)]"
                  : "bg-white border-white hover:-rotate-1 hover:-translate-y-[1px] hover:shadow-md"
              }`}
            >
              <h3 className={`text-[11px] font-black tracking-widest mb-3 opacity-70 ${isNightMode ? "text-[#6477BB]" : "text-[#A3C68C]"}`}>추천 게시글</h3>
              <div className={`p-4 rounded-2xl border italic text-sm font-medium leading-relaxed ${isNightMode ? "bg-[#F8FAFF] border-[#D7E0FF] text-[#5F667D]" : "bg-[#FDFCFB] border-[#EADFC8]/30 text-[#8B7E74]"}`}>
                "{reportData.topPost}"
              </div>
            </div>
          )}

          <div className="space-y-4">
            {reportData.event && (
              <div
                className={`rounded-[32px] p-5 shadow-sm border transition-all duration-200 ${
                  isNightMode
                    ? "bg-[#ECEFF7]/95 border-white/70 hover:bg-[#F3F6FF]/95"
                    : "bg-[#FFF9E6]/80 border-white hover:shadow-sm"
                }`}
              >
                <h3 className={`text-[10px] font-black tracking-widest mb-2 opacity-60 ${isNightMode ? "text-[#7284C7]" : "text-[#F4A261]"}`}>일정 안내</h3>
                <p className={`text-xs font-black leading-tight ${isNightMode ? "text-[#4C5368]" : "text-[#8B7E74]"}`}>
                  {reportData.event}
                </p>
              </div>
            )}

            {reportData.subsidy && (
              <div
                className={`rounded-[32px] p-5 shadow-sm border flex flex-col justify-between transition-all duration-200 ${
                  isNightMode
                    ? "bg-[#ECEFF7]/95 border-white/70 hover:bg-[#F3F6FF]/95"
                    : "bg-[#E6F5EB]/80 border-white hover:shadow-sm"
                }`}
              >
                <div>
                  <h3 className={`text-[10px] font-black tracking-widest mb-2 opacity-60 ${isNightMode ? "text-[#6477BB]" : "text-[#A3C68C]"}`}>혜택 정보</h3>
                  <p className={`text-xs font-black leading-tight line-clamp-2 ${isNightMode ? "text-[#374054]" : "text-[#5D564E]"}`}>
                    {reportData.subsidy}
                  </p>
                </div>
                {reportData.subsidyUrl && (
                  <a
                    href={reportData.subsidyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-3 text-[10px] font-black underline underline-offset-2 transition-colors focus-visible:outline-none ${
                      isNightMode
                        ? "text-[#6477BB] hover:text-[#4F63AE] focus-visible:ring-2 focus-visible:ring-[#AFC1F2]"
                        : "text-[#A3C68C] hover:text-[#7FA669] focus-visible:ring-2 focus-visible:ring-[#A3C68C]/40"
                    }`}
                  >
                    자세히 보기 →
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default DailyReportPage;
