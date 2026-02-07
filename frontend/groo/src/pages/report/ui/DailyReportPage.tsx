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
      <div className="bg-white min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto relative pb-20">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-[#A5B68D]">로딩 중...</div>
        </div>
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div className="bg-white min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto relative pb-20">
        <header className="p-5 bg-white/50 backdrop-blur-md h-[60px] flex items-center shrink-0 border-b border-[#EADFC8]/30 sticky top-0 z-50 relative">
          <button
            onClick={handleBack}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors active:scale-90 z-10"
            aria-label="뒤로가기"
          >
            <ArrowLeft size={24} className="text-[#5D564E]" strokeWidth={2.5} />
          </button>
          <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-black text-[#5D564E] tracking-tight opacity-90 pointer-events-none">
            오늘의 리포트
          </h1>
          <div className="w-10 h-10" aria-hidden />
        </header>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-[#888]">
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
    <div className="bg-[#F9F5F0] min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto relative pb-24">
      <Modal isOpen={isAlertModal} message={alertMessage} onClose={() => setIsAlertModal(false)} />

      {/* Header */}
      <header className="p-5 bg-white/50 backdrop-blur-md h-[60px] flex items-center shrink-0 border-b border-[#EADFC8]/30 sticky top-0 z-50 relative">
        <button 
          onClick={handleBack} 
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors active:scale-90 z-10"
          aria-label="뒤로가기"
        >
          <ArrowLeft size={24} className="text-[#5D564E]" strokeWidth={2.5} />
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-black text-[#5D564E] tracking-tight opacity-90 pointer-events-none">
          오늘의 리포트
        </h1>
        <div className="w-10 h-10" aria-hidden />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Main Emotion Card */}
        <section className="bg-white rounded-[40px] p-8 shadow-sm border border-white flex flex-col items-center mb-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-[#A3C68C]/10" />
          
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-[#F4A261]/10 rounded-full blur-2xl scale-125 animate-pulse" />
            <div className="w-28 h-28 rounded-full bg-[#FDFCFB] flex items-center justify-center border-4 border-white shadow-lg relative z-10">
              <img
                src={getEmotionImage(reportData.emotionScore)}
                alt="emotion"
                className="w-20 h-20 object-contain"
              />
            </div>
          </div>

          <p className="text-[11px] font-black text-[#8B7E74] tracking-widest mb-1">{formatDate(reportData.reportDate)} 기준</p>
          <h2 className="text-2xl font-black text-[#5D564E] mb-8">
            {getEmotionStatus(reportData.emotionScore)}
          </h2>

          <Button
            variant="secondary"
            size="md"
            onClick={() => navigate("/report/monthly")}
            className="bg-[#A3C68C] shadow-lg shadow-[#A3C68C]/20 text-white border-none"
            rightIcon={<ChevronRight size={16} strokeWidth={3} />}
          >
            월간 리포트 보기
          </Button>
        </section>

        {/* Details Section - Sticky Note Style */}
        <div className="space-y-4">
          <div className="bg-white rounded-[32px] p-6 shadow-sm border border-white relative group transition-transform hover:rotate-1">
            <div className="absolute top-4 right-6 w-8 h-8 rounded-full bg-[#FFF0E3] flex items-center justify-center text-[#F4A261]">
              <Smile size={20} strokeWidth={2.5} />
            </div>
            <h3 className="text-[11px] font-black text-[#A3C68C] tracking-widest mb-3 opacity-70">오늘의 요약</h3>
            <p className="text-[15px] text-[#5D564E] leading-relaxed font-bold break-keep">
              {reportData.summary}
            </p>
          </div>

          {reportData.topPost && (
            <div className="bg-white rounded-[32px] p-6 shadow-sm border border-white transition-transform hover:-rotate-1">
              <h3 className="text-[11px] font-black text-[#A3C68C] tracking-widest mb-3 opacity-70">추천 게시글</h3>
              <div className="p-4 bg-[#FDFCFB] rounded-2xl border border-[#EADFC8]/30 italic text-sm text-[#8B7E74] font-medium leading-relaxed">
                "{reportData.topPost}"
              </div>
            </div>
          )}

          <div className="space-y-4">
            {reportData.event && (
              <div className="bg-[#FFF9E6]/80 rounded-[32px] p-5 shadow-sm border border-white">
                <h3 className="text-[10px] font-black text-[#F4A261] tracking-widest mb-2 opacity-60">일정 안내</h3>
                <p className="text-xs text-[#8B7E74] font-black leading-tight">
                  {reportData.event}
                </p>
              </div>
            )}

            {reportData.subsidy && (
              <div className="bg-[#E6F5EB]/80 rounded-[32px] p-5 shadow-sm border border-white flex flex-col justify-between">
                <div>
                  <h3 className="text-[10px] font-black text-[#A3C68C] tracking-widest mb-2 opacity-60">혜택 정보</h3>
                  <p className="text-xs text-[#5D564E] font-black leading-tight line-clamp-2">
                    {reportData.subsidy}
                  </p>
                </div>
                {reportData.subsidyUrl && (
                  <a
                    href={reportData.subsidyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 text-[10px] font-black text-[#A3C68C] underline underline-offset-2"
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
