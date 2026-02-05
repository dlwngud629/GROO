import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, Search } from "lucide-react";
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
  const [firstChildId, setFirstChildId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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
        // 부모 리포트 조회
        const parentResponse = await reportApi.getReportsByMember(
          user.memberId,
        );
        if (parentResponse.code === "SUCCESS") {
          setParentReports(parentResponse.data.items);
        }

        // 아이 목록 조회 및 첫 번째 아이 리포트 조회
        const childrenResponse = await childApi.getChildren();
        if (
          childrenResponse.code === "SUCCESS" &&
          childrenResponse.data.length > 0
        ) {
          const childId = childrenResponse.data[0].childId;
          setFirstChildId(childId);
          const childReportResponse =
            await reportApi.getReportsByMember(childId);
          if (childReportResponse.code === "SUCCESS") {
            setChildReports(childReportResponse.data.items);
          }
        }
      } catch (error) {
        console.error("데이터 로딩 실패:", error);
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

  const currentReport = getReportByDate(selectedDate);

  // 이전 달로 이동
  const handlePreviousMonth = () => {
    const newDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() - 1,
      1,
    );
    setCurrentDate(newDate);
    setSelectedDate(newDate);
  };

  // 다음 달로 이동
  const handleNextMonth = () => {
    const newDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      1,
    );
    setCurrentDate(newDate);
    setSelectedDate(newDate);
  };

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

  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];

    // 빈 칸 추가 (이전 달)
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="aspect-square"></div>);
    }

    // 날짜 추가
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const isToday =
        day === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear();
      const isSelected =
        selectedDate &&
        day === selectedDate.getDate() &&
        month === selectedDate.getMonth() &&
        year === selectedDate.getFullYear();
      const dayReport = getReportByDate(new Date(year, month, day));

      days.push(
        <div
          key={day}
          className={`h-16 flex flex-col items-center justify-start pt-2 text-sm text-[#333] cursor-pointer rounded-lg transition-colors relative ${
            isToday ? "bg-[#8a888840] text-white font-bold" : ""
          } ${isSelected ? " text-green-600 font-bold border-2 border-[#52C41A]" : ""}`}
          onClick={() => setSelectedDate(new Date(year, month, day))}
        >
          <span className="relative z-10">{day}</span>
          {dayReport && (
            <img
              src={getEmotionImage(dayReport.emotionScore)}
              alt="emotion"
              className="w-5 h-5 object-contain absolute bottom-1"
            />
          )}
        </div>,
      );
    }

    return days;
  };

  return (
    <div className="bg-[#F5F5F5] min-h-screen flex flex-col font-nanum max-w-[450px] mx-auto relative pb-5 pt-[80px]">
      <button
        onClick={() => navigate(-1)}
        className="absolute top-[30px] left-5 w-[45px] h-[45px] rounded-full bg-[#52C41A] flex items-center justify-center border-none cursor-pointer shadow-sm z-10"
      >
        <ArrowLeft size={28} color="#FFFFFF" strokeWidth={3} />
      </button>

      <div className="absolute top-[30px] left-1/2 -translate-x-1/2 flex bg-white rounded-full p-1 shadow-sm border border-[#E0E0E0] z-10">
        <button
          onClick={() => setReportType("child")}
          className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
            reportType === "child"
              ? "bg-[#52C41A] text-white"
              : "text-[#888] hover:bg-gray-50"
          }`}
        >
          아이 리포트
        </button>
        <button
          onClick={() => setReportType("parent")}
          className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
            reportType === "parent"
              ? "bg-[#52C41A] text-white"
              : "text-[#888] hover:bg-gray-50"
          }`}
        >
          부모 리포트
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 scrollbar-hide">
        {/* 달력 (Calendar Page 스타일) */}
        <div className="bg-white rounded-2xl p-5 mb-5 shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
          <div className="mb-4 flex items-center justify-between">
            <button
              onClick={handlePreviousMonth}
              className="w-8 h-8 flex items-center justify-center bg-transparent rounded-lg border-none cursor-pointer hover:bg-[#D0D0D0]"
            >
              <ChevronLeft size={20} color="#333" />
            </button>
            <h3 className="text-base font-bold text-[#333] m-0">
              {currentDate.getFullYear()}년 {monthNames[currentDate.getMonth()]}
            </h3>
            <button
              onClick={handleNextMonth}
              className="w-8 h-8 flex items-center justify-center bg-transparent rounded-lg border-none cursor-pointer hover:bg-[#D0D0D0]"
            >
              <ChevronRight size={20} color="#333" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-2">
            {weekDays.map((day) => (
              <div
                key={day}
                className="text-center text-sm text-[#999] font-bold"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">{renderCalendar()}</div>
        </div>

        {/* Report Section */}
        {currentReport ? (
          <div className="animate-fade-in-up">
            <div className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.1)] border border-[#F0F0F0]">
              <div className="px-5 py-4 border-b border-[#F0F0F0] flex items-center justify-between bg-white">
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold text-[#4A4A4A]">
                    {selectedDate.getMonth() + 1}월 {selectedDate.getDate()}일
                  </span>
                  <span className="text-xs text-[#888] bg-[#F5F5F5] px-2 py-0.5 rounded-full">
                    데일리 리포트
                  </span>
                </div>
                <div className="w-9 h-9 rounded-full bg-[#F5F5F5] flex items-center justify-center">
                  <img
                    src={getEmotionImage(currentReport.emotionScore)}
                    alt="emotion"
                    className="w-6 h-6 object-contain"
                  />
                </div>
              </div>

              <div className="p-5 flex flex-col gap-6">
                {/* 리포트 요약 */}
                <div className="bg-[#6dbaf141] rounded-2xl p-5 border border-[#E0E7FF] shadow-sm">
                  <h3 className="text-sm font-bold text-[#0789e6] mb-3 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">
                      📝
                    </span>
                    리포트 요약
                  </h3>
                  <div className="text-sm text-[#374151] leading-relaxed font-medium">
                    {currentReport.summary}
                  </div>
                </div>

                {/* 추천 게시글 */}
                {currentReport.topPost && (
                  <div className="bg-[#f294c830] rounded-2xl p-5 border border-[#FCE7F3] shadow-sm">
                    <h3 className="text-sm font-bold text-[#f277bb] mb-3 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">
                        🌟
                      </span>
                      추천 게시글
                    </h3>
                    <div className="text-sm text-[#374151] leading-relaxed font-medium">
                      {currentReport.topPost}
                    </div>
                  </div>
                )}

                {/* 일정 안내 */}
                {currentReport.event && (
                  <div className="bg-[#29cf694c] rounded-2xl p-5 border border-[#DCFCE7] shadow-sm">
                    <h3 className="text-sm font-bold text-[#15803D] mb-3 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">
                        📅
                      </span>
                      일정 안내
                    </h3>
                    <div className="text-sm text-[#374151] leading-relaxed font-medium">
                      {currentReport.event}
                    </div>
                  </div>
                )}

                {/* 혜택 정보 */}
                {currentReport.subsidy && (
                  <div className="bg-[#ffca385d] rounded-2xl p-5 border border-[#FFEDD5] shadow-sm">
                    <h3 className="text-sm font-bold text-[#C2410C] mb-3 flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-lg shadow-sm">
                        💰
                      </span>
                      혜택 정보
                    </h3>
                    <div className="text-sm text-[#374151] leading-relaxed font-medium">
                      {currentReport.subsidy}
                    </div>
                    {currentReport.subsidyUrl && (
                      <a
                        href={currentReport.subsidyUrl}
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
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-[#A0A0A0] gap-3 bg-white rounded-2xl border border-[#F0F0F0] shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
            <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center">
              <Search size={20} strokeWidth={2} className="text-[#CCC]" />
            </div>
            <span className="text-sm font-medium">작성된 리포트가 없어요</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default MonthlyReportPage;
