import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Search, Sparkles } from "lucide-react";
import { reportApi } from "../../../shared/api/report";
import type { ReportItem } from "../../../shared/api/report";
import { childApi } from "../../../shared/api/child";
import { useAuthStore } from "../../../entities/user/model/store";
import emotion1 from "../../../shared/assets/report/emotion1.png";
import emotion2 from "../../../shared/assets/report/emotion2.png";
import emotion3 from "../../../shared/assets/report/emotion3.png";
import emotion4 from "../../../shared/assets/report/emotion4.png";
import emotion5 from "../../../shared/assets/report/emotion5.png";

type ReportType = "parent" | "child";

const MonthlyReportPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [reportType, setReportType] = useState<ReportType>("parent");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [parentReports, setParentReports] = useState<ReportItem[]>([]);
  const [childReports, setChildReports] = useState<ReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/main/parent", { replace: true });
  };

  const monthNames = [
    "1월",
    "2월",
    "3월",
    "4월",
    "5월",
    "6월",
    "7월",
    "8월",
    "9월",
    "10월",
    "11월",
    "12월",
  ];
  const weekDays = ["일", "월", "화", "수", "목", "금", "토"];

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.memberId) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const parentResponse = await reportApi.getReportsByMember(user.memberId);
        if (parentResponse.code === "SUCCESS") {
          setParentReports(parentResponse.data.items);
        }

        const childrenResponse = await childApi.getChildren();
        if (childrenResponse.code === "SUCCESS" && childrenResponse.data.length > 0) {
          const childId = childrenResponse.data[0].childId;
          const childReportResponse = await reportApi.getReportsByMember(childId);
          if (childReportResponse.code === "SUCCESS") {
            setChildReports(childReportResponse.data.items);
          }
        }
      } catch (error) {
        console.error("월간 리포트 데이터 로딩 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const currentReports = reportType === "parent" ? parentReports : childReports;

  const getReportByDate = (date: Date) => {
    return currentReports.find((report) => {
      const reportDate = new Date(report.reportDate);
      return (
        reportDate.getFullYear() === date.getFullYear() &&
        reportDate.getMonth() === date.getMonth() &&
        reportDate.getDate() === date.getDate()
      );
    });
  };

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

  const formatDateLabel = (date: Date) => {
    return `${date.getMonth() + 1}월 ${date.getDate()}일`;
  };

  const currentReport = getReportByDate(selectedDate);

  const handlePreviousMonth = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    setCurrentDate(newDate);
    setSelectedDate(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    setCurrentDate(newDate);
    setSelectedDate(newDate);
  };

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square" />);
    }

    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday =
        day === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear();
      const isSelected =
        day === selectedDate.getDate() &&
        month === selectedDate.getMonth() &&
        year === selectedDate.getFullYear();
      const dayReport = getReportByDate(new Date(year, month, day));

      days.push(
        <button
          key={day}
          type="button"
          className={`aspect-square rounded-2xl relative transition-all flex flex-col items-center justify-center pt-1 ${
            isSelected
              ? "bg-[#E6F5EB] ring-2 ring-[#A3C68C] text-[#5D564E]"
              : "bg-transparent hover:bg-[#F7F2EC] text-[#5D564E]"
          } ${isToday && !isSelected ? "ring-1 ring-[#F4A261]/60" : ""}`}
          onClick={() => setSelectedDate(new Date(year, month, day))}
        >
          <span className="text-sm font-black">{day}</span>
          {dayReport && (
            <img
              src={getEmotionImage(dayReport.emotionScore)}
              alt="emotion"
              className="w-4 h-4 object-contain mt-1"
            />
          )}
        </button>,
      );
    }

    return days;
  };

  if (isLoading) {
    return (
      <div className="bg-[#F9F5F0] min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto">
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 border-4 border-[#A3C68C] border-t-transparent rounded-full animate-spin" />
          <div className="text-[#8B7E74] font-bold">리포트를 불러오는 중이에요</div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F9F5F0] min-h-screen flex flex-col font-nanum groo-report-font max-w-[450px] mx-auto">
      <header className="p-5 bg-white/50 backdrop-blur-md h-[60px] flex items-center shrink-0 border-b border-[#EADFC8]/30 sticky top-0 z-40 relative">
        <button
          onClick={handleBack}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors active:scale-90 z-10"
          aria-label="뒤로가기"
        >
          <ArrowLeft size={24} className="text-[#5D564E]" strokeWidth={2.5} />
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-black text-[#5D564E] tracking-tight opacity-90 pointer-events-none">
          월간 리포트
        </h1>
        <div className="w-10 h-10" aria-hidden />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-7">
        <section className="bg-white rounded-[34px] p-4 shadow-sm border border-white mb-5">
          <div className="flex bg-[#F9F5F0] rounded-full p-1 mb-4">
            <button
              type="button"
              onClick={() => setReportType("child")}
              className={`flex-1 py-2 rounded-full text-sm font-black transition-all ${
                reportType === "child" ? "bg-[#A3C68C] text-white shadow-sm" : "text-[#8B7E74]"
              }`}
            >
              아이 리포트
            </button>
            <button
              type="button"
              onClick={() => setReportType("parent")}
              className={`flex-1 py-2 rounded-full text-sm font-black transition-all ${
                reportType === "parent" ? "bg-[#A3C68C] text-white shadow-sm" : "text-[#8B7E74]"
              }`}
            >
              부모 리포트
            </button>
          </div>

          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={handlePreviousMonth}
              className="w-9 h-9 rounded-full bg-[#F7F2EC] flex items-center justify-center hover:bg-[#EFE7DE] transition-colors"
            >
              <ChevronLeft size={18} className="text-[#8B7E74]" />
            </button>
            <h3 className="text-lg font-black text-[#5D564E]">
              {currentDate.getFullYear()}년 {monthNames[currentDate.getMonth()]}
            </h3>
            <button
              type="button"
              onClick={handleNextMonth}
              className="w-9 h-9 rounded-full bg-[#F7F2EC] flex items-center justify-center hover:bg-[#EFE7DE] transition-colors"
            >
              <ChevronRight size={18} className="text-[#8B7E74]" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-2">
            {weekDays.map((day) => (
              <div key={day} className="text-center text-[11px] font-black text-[#8B7E74] opacity-70">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">{renderCalendar()}</div>
        </section>

        {currentReport ? (
          <section className="bg-white rounded-[34px] p-6 shadow-sm border border-white animate-in fade-in duration-300">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[11px] font-black text-[#8B7E74] tracking-widest opacity-70">
                  선택 날짜
                </p>
                <h2 className="text-xl font-black text-[#5D564E] mt-1">{formatDateLabel(selectedDate)}</h2>
              </div>
              <div className="w-12 h-12 rounded-full bg-[#FDFCFB] border border-[#EADFC8]/50 flex items-center justify-center">
                <img
                  src={getEmotionImage(currentReport.emotionScore)}
                  alt="emotion"
                  className="w-8 h-8 object-contain"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-[#FDFCFB] rounded-2xl p-4 border border-[#EADFC8]/30">
                <h3 className="text-[11px] font-black text-[#A3C68C] tracking-widest mb-2">오늘의 요약</h3>
                <p className="text-sm text-[#5D564E] font-bold leading-relaxed break-keep">
                  {currentReport.summary}
                </p>
              </div>

              {currentReport.topPost && (
                <div className="bg-[#FFF9F3] rounded-2xl p-4 border border-[#F7E4CF]">
                  <h3 className="text-[11px] font-black text-[#F4A261] tracking-widest mb-2">추천 게시글</h3>
                  <p className="text-sm text-[#8B7E74] font-bold italic leading-relaxed">
                    "{currentReport.topPost}"
                  </p>
                </div>
              )}

              <div className="space-y-3">
                {currentReport.event && (
                  <div className="bg-[#FFF9E6]/80 rounded-2xl p-4 border border-[#F8EBC2]">
                    <h3 className="text-[10px] font-black text-[#F4A261] tracking-widest mb-2">일정 안내</h3>
                    <p className="text-xs text-[#8B7E74] font-black leading-tight">
                      {currentReport.event}
                    </p>
                  </div>
                )}

                {currentReport.subsidy && (
                  <div className="bg-[#E6F5EB]/80 rounded-2xl p-4 border border-[#CFE8D7]">
                    <h3 className="text-[10px] font-black text-[#A3C68C] tracking-widest mb-2">혜택 정보</h3>
                    <p className="text-xs text-[#5D564E] font-black leading-tight line-clamp-3">
                      {currentReport.subsidy}
                    </p>
                    {currentReport.subsidyUrl && (
                      <a
                        href={currentReport.subsidyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-[10px] font-black text-[#6F8F74] underline underline-offset-2"
                      >
                        자세히 보기 →
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-[#8B7E74] gap-3 bg-white rounded-[34px] border border-[#EADFC8]/40 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-[#F7F2EC] flex items-center justify-center">
              <Search size={20} className="text-[#B7ACA3]" />
            </div>
            <p className="text-sm font-black">선택한 날짜의 리포트가 없어요</p>
            <p className="text-xs font-bold opacity-70">달력에서 다른 날짜를 눌러 확인해보세요.</p>
          </div>
        )}

        <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#8B7E74] font-black opacity-70">
          <Sparkles size={14} />
          매일 쌓인 기록을 한 번에 확인할 수 있어요.
        </div>
      </div>
    </div>
  );
};

export default MonthlyReportPage;
