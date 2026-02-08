import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft, ChevronRight, Sparkles } from "lucide-react";
import { reportApi } from "../../../shared/api/report";
import type { ReportItem } from "../../../shared/api/report";
import { useAuthStore } from "../../../entities/user/model/store";
import { NightBackground } from "../../main/ui/components/NightBackground";
import Button from "../../../shared/ui/Button/Button";
import emotion1 from "../../../shared/assets/report/emotion1.png";
import emotion2 from "../../../shared/assets/report/emotion2.png";
import emotion3 from "../../../shared/assets/report/emotion3.png";
import emotion4 from "../../../shared/assets/report/emotion4.png";
import emotion5 from "../../../shared/assets/report/emotion5.png";

const ChildReportPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const childId = location.state?.childId;
  const [reportData, setReportData] = useState<ReportItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/main/parent", { replace: true });
  };

  useEffect(() => {
    const fetchReport = async () => {
      if (!childId) {
        setError("자녀 정보를 찾을 수 없습니다.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const response = await reportApi.getReportsByMember(childId);

        if (response.code === "SUCCESS" && response.data.items.length > 0) {
          setReportData(response.data.items[0]);
        } else {
          setError("리포트가 없습니다.");
        }
      } catch (fetchError: any) {
        console.error("아이 리포트 로딩 실패:", fetchError);
        if (fetchError.response?.data?.code === "MEMBER_NOT_FOUND") {
          setError("존재하지 않는 회원입니다.");
        } else {
          setError("리포트를 불러오는데 실패했습니다.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [childId]);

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

  const getEmotionStatus = (score: number) => {
    if (score === 5) return "매우 좋았어요 😊";
    if (score === 4) return "좋았어요 🙂";
    if (score === 3) return "보통이었어요 😐";
    if (score === 2) return "조금 힘들었어요 😔";
    return "많이 힘들었어요 😢";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
  };

  if (isLoading) {
    return (
      <div
        className={`min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto relative overflow-hidden transition-colors duration-700 ${
          isNightMode ? "bg-[#0F172A] text-white" : "bg-[#F9F5F0] text-[#5D564E]"
        }`}
      >
        <NightBackground />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 relative z-10">
          <div
            className={`w-12 h-12 border-4 border-t-transparent rounded-full animate-spin ${
              isNightMode ? "border-[#AFC1F2]" : "border-[#A3C68C]"
            }`}
          />
          <div className={`font-bold ${isNightMode ? "text-white/40" : "text-[#8B7E74]"}`}>리포트를 불러오는 중이에요</div>
        </div>
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div
        className={`min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto relative overflow-hidden transition-colors duration-700 ${
          isNightMode ? "bg-[#0F172A] text-white" : "bg-[#F9F5F0] text-[#5D564E]"
        }`}
      >
        <NightBackground />
        <header
          className={`p-5 backdrop-blur-md h-[60px] flex items-center border-b relative z-20 ${
            isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/60 border-[#EADFC8]/30"
          }`}
        >
          <button
            onClick={handleBack}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-90 z-10 focus-visible:outline-none ${
              isNightMode
                ? "bg-white/10 text-white border border-white/20"
                : "bg-white/50 text-[#5D564E] border-[#EADFC8]/40 shadow-sm"
            }`}
            aria-label="뒤로가기"
          >
            <ArrowLeft size={24} strokeWidth={2.5} />
          </button>
          <h1
            className={`absolute left-1/2 -translate-x-1/2 text-lg font-black tracking-tight opacity-90 pointer-events-none ${
              isNightMode ? "text-white" : "text-[#5D564E]"
            }`}
          >
            아이 리포트
          </h1>
        </header>
        <div className="flex-1 flex items-center justify-center p-6 relative z-10">
          <div
            className={`w-full rounded-[28px] p-8 text-center border shadow-sm ${
              isNightMode
                ? "bg-white/5 border-white/10 backdrop-blur-xl"
                : "bg-white border-[#EADFC8]/40"
            }`}
          >
            <p className={`font-bold ${isNightMode ? "text-white/60" : "text-[#8B7E74]"}`}>{error || "리포트를 찾을 수 없습니다."}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto relative overflow-hidden transition-colors duration-700 ${
        isNightMode ? "bg-[#0F172A] text-white" : "bg-[#F9F5F0] text-[#5D564E]"
      }`}
    >
      <NightBackground />
      <header
        className={`p-5 backdrop-blur-md flex items-center shrink-0 border-b sticky top-0 z-40 transition-colors duration-500 ${
          isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/50 border-[#EADFC8]/30"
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
              ? "bg-white/10 text-white border border-white/20"
              : "bg-white/50 text-[#5D564E] border-[#EADFC8]/40 shadow-sm"
          }`}
          aria-label="뒤로가기"
        >
          <ArrowLeft size={24} strokeWidth={2.5} />
        </button>
        <h1
          className={`absolute left-1/2 -translate-x-1/2 text-lg font-black tracking-tight opacity-90 pointer-events-none ${
            isNightMode ? "text-white" : "text-[#5D564E]"
          }`}
        >
          아이 리포트
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative z-10">
        <section
          className={`rounded-[40px] p-8 shadow-sm border flex flex-col items-center mb-6 relative overflow-hidden transition-all duration-500 ${
            isNightMode
              ? "bg-white/5 border-white/10 backdrop-blur-xl"
              : "bg-white border-white"
          }`}
        >
          <div className={`absolute top-0 left-0 w-full h-2 ${isNightMode ? "bg-white/5" : "bg-[#A3C68C]/10"}`} />
          <div className="relative mb-6">
            <div className={`absolute inset-0 rounded-full blur-2xl scale-125 animate-pulse ${isNightMode ? "bg-white/10" : "bg-[#F4A261]/10"}`} />
            <div className={`w-28 h-28 rounded-full flex items-center justify-center border-4 shadow-lg relative z-10 transition-all ${isNightMode ? "bg-[#1E293B] border-white/20" : "bg-[#FDFCFB] border-white"}`}>
              <img
                src={getEmotionImage(reportData.emotionScore)}
                alt="emotion"
                className="w-20 h-20 object-contain"
              />
            </div>
          </div>

          <p className={`text-[11px] font-black tracking-widest mb-1 ${isNightMode ? "text-white/40" : "text-[#8B7E74]"}`}>
            {formatDate(reportData.reportDate)} 기준
          </p>
          <h2 className={`text-2xl font-black mb-8 ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>
            {getEmotionStatus(reportData.emotionScore)}
          </h2>

          <Button
            variant="secondary"
            size="md"
            onClick={() => navigate("/report/monthly")}
            className={
              isNightMode
                ? "bg-[#A3C68C] text-[#0F172A] shadow-[0_8px_20px_rgba(163,198,140,0.25)] border-none hover:bg-[#B4D49F] active:scale-[0.98]"
                : "bg-[#A3C68C] shadow-lg shadow-[#A3C68C]/20 text-white border-none hover:bg-[#8FB076] active:scale-[0.98]"
            }
            rightIcon={<ChevronRight size={16} strokeWidth={3} />}
          >
            월간 리포트 보기
          </Button>
        </section>

        <div className="space-y-4 pb-10">
          <div
            className={`rounded-[32px] p-6 shadow-sm border relative transition-all duration-500 ${
              isNightMode
                ? "bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10"
                : "bg-white border-white hover:-translate-y-[1px] hover:shadow-md"
            }`}
          >
            <div className={`absolute top-4 right-6 w-8 h-8 rounded-full flex items-center justify-center ${isNightMode ? "bg-white/10 text-white" : "bg-[#FFF0E3] text-[#F4A261]"}`}>
              <Sparkles size={18} strokeWidth={2.5} />
            </div>
            <h3 className={`text-[11px] font-black tracking-widest mb-3 opacity-70 ${isNightMode ? "text-[#A3C68C]" : "text-[#A3C68C]"}`}>
              오늘의 요약
            </h3>
            <p className={`text-[15px] leading-relaxed font-bold break-keep ${isNightMode ? "text-white/90" : "text-[#5D564E]"}`}>
              {reportData.summary}
            </p>
          </div>

          {reportData.topPost && (
            <div
              className={`rounded-[32px] p-6 shadow-sm border transition-all duration-500 ${
                isNightMode
                  ? "bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10"
                  : "bg-white border-white hover:-translate-y-[1px] hover:shadow-md"
              }`}
            >
              <h3 className={`text-[11px] font-black tracking-widest mb-3 opacity-70 ${isNightMode ? "text-[#A3C68C]" : "text-[#A3C68C]"}`}>
                추천 게시글
              </h3>
              <div className={`p-4 rounded-2xl border italic text-sm font-medium leading-relaxed ${isNightMode ? "bg-white/5 border-white/5 text-white/60" : "bg-[#FDFCFB] border-[#EADFC8]/30 text-[#8B7E74]"}`}>
                "{reportData.topPost}"
              </div>
            </div>
          )}

          <div className="space-y-4">
            {reportData.event && (
              <div
                className={`rounded-[32px] p-5 shadow-sm border transition-all duration-500 ${
                  isNightMode
                    ? "bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10"
                    : "bg-[#FFF9E6]/80 border-white hover:shadow-sm"
                }`}
              >
                <h3 className={`text-[10px] font-black tracking-widest mb-2 opacity-60 ${isNightMode ? "text-[#F4A261]" : "text-[#F4A261]"}`}>
                  일정 안내
                </h3>
                <p className={`text-xs font-black leading-tight ${isNightMode ? "text-white/70" : "text-[#8B7E74]"}`}>
                  {reportData.event}
                </p>
              </div>
            )}

            {reportData.subsidy && (
              <div
                className={`rounded-[32px] p-5 shadow-sm border flex flex-col justify-between transition-all duration-500 ${
                  isNightMode
                    ? "bg-white/5 border-white/10 backdrop-blur-xl hover:bg-white/10"
                    : "bg-[#E6F5EB]/80 border-white hover:shadow-sm"
                }`}
              >
                <div>
                  <h3 className={`text-[10px] font-black tracking-widest mb-2 opacity-60 ${isNightMode ? "text-[#A3C68C]" : "text-[#A3C68C]"}`}>
                    혜택 정보
                  </h3>
                  <p className={`text-xs font-black leading-tight line-clamp-2 ${isNightMode ? "text-white/90" : "text-[#5D564E]"}`}>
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
                        ? "text-[#A3C68C] hover:text-white"
                        : "text-[#A3C68C] hover:text-[#7FA669]"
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
    </div>
  );
};

export default ChildReportPage;