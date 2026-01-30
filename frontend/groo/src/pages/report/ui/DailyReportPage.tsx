import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../../../widgets/BottomNav/ui/BottomNav";
import treeBasic from "../../chat/assets/tree_basic.png";
import { reportApi } from "../../../shared/api/report";
import type { ReportSummary } from "../../../shared/api/report";

const DailyReportPage = () => {
  const navigate = useNavigate();
  const [reportData, setReportData] = useState<ReportSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setIsLoading(true);
        // 실제로는 현재 날짜를 YYYY-MM-DD 형식으로 보낼 수 있습니다.
        const response = await reportApi.getDailyReport("2026-01-30");
        if (response.code === "SUCCESS") {
          setReportData(response.data);
        }
      } catch (error) {
        console.error("데일리 리포트 로딩 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, []);

  if (isLoading || !reportData) {
    return (
      <div className="bg-white min-h-screen flex flex-col font-nanum max-w-[450px] mx-auto relative pb-20">
        로딩 중...
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen flex flex-col font-nanum max-w-[450px] mx-auto relative pb-20">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-[15px] bg-transparent h-[60px]">
        <button
          onClick={() => navigate(-1)}
          className="bg-[#D9D9D9] border-none rounded-full w-8 h-8 flex items-center justify-center cursor-pointer text-white"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#5D5A54"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <div className="text-base font-bold text-[#A5B68D]">
          {reportData.date}
        </div>
        <div className="w-6"></div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-[15px] flex flex-col items-center">
        {/* Title Section */}
        <div className="w-full bg-[#F2F2F2] py-2.5 text-center rounded-t-lg -mb-px border border-[#E0E0E0]">
          <div className="text-[15px] font-bold text-[#4A4A4A]">
            오늘의 리포트
          </div>
        </div>

        {/* Main Report Card */}
        <div className="w-full bg-[#F2F2F2] rounded-b-lg py-5 px-[15px] flex flex-col items-center border border-[#E0E0E0] border-t-0 mb-3">
          <div className="w-[100px] h-[100px] rounded-full bg-white flex items-center justify-center border-4 border-[#A5B68D] mb-[15px]">
            <img
              src={treeBasic}
              alt="tree"
              className="w-[65px] h-[65px] object-contain"
            />
          </div>
          <div className="text-base text-[#4A4A4A] mb-[5px]">
            오늘{" "}
            <span className="text-[#A5B68D] font-bold">
              {reportData.childName}
            </span>
            (이)는
          </div>
          <div className="text-[22px] font-bold text-[#A5B68D] mb-[15px]">
            {reportData.status}
          </div>

          {/* Monthly Report Button moved inside reportCard */}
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

        <div className="w-full bg-[#F2F2F2] rounded-lg p-[15px] flex flex-col items-center border border-[#E0E0E0] mb-[15px]">
          <div className="w-full text-left">
            <div className="flex justify-center gap-1.5 flex-wrap mb-[3px]">
              {reportData.keywords.map((kw, idx) => (
                <span
                  key={idx}
                  className="bg-white text-[#A5B68D] py-[3px] px-2.5 rounded-[15px] text-[11px] font-bold border border-[#A5B68D]"
                >
                  {kw}
                </span>
              ))}
            </div>
            <div className="my-2.5 border-b border-dashed border-[#DDD]"></div>
            <div className="text-[13px] font-bold text-[#5D5A54] mb-2 text-center">
              💡 아이의 마음 들여다보기
            </div>
            <div className="text-xs text-[#4A4A4A] leading-relaxed break-keep">
              {reportData.insight}
            </div>
            <div className="my-2.5 border-b border-dashed border-[#DDD]"></div>
            <div className="text-[11px] text-[#888] italic text-center">
              "{reportData.tip}"
            </div>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default DailyReportPage;
