import React from "react";
import type { Policy } from "../../../shared/api/policy";
import { ChevronRight, Heart } from "lucide-react";

interface PolicyCardProps {
  policy: Policy;
  onClick: () => void;
}

const PolicyCard: React.FC<PolicyCardProps> = ({ policy, onClick }) => {
  // 카테고리별 아기자기한 색상 매핑
  const getCategoryStyle = (category: string) => {
    const firstCat = category.split(",")[0].trim();
    const styleMap: Record<string, string> = {
      영유아: "bg-[#E6F5EB] text-[#A3C68C]",
      아동: "bg-blue-50 text-blue-400",
      청소년: "bg-purple-50 text-purple-400",
      청년: "bg-green-50 text-green-400",
      임신: "bg-[#FFF0E3] text-[#F4A261]",
      출산: "bg-orange-50 text-orange-400",
    };
    return styleMap[firstCat] || "bg-gray-50 text-gray-400";
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-[32px] p-6 shadow-sm border border-white hover:shadow-md transition-all active:scale-[0.98] cursor-pointer group relative overflow-hidden"
    >
      {/* Deco Tag - Diary Index style */}
      <div className="absolute top-0 right-12 w-8 h-1.5 bg-[#A3C68C]/10 rounded-full" />

      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${getCategoryStyle(policy.category)}`}>
              {policy.category.split(",")[0]}
            </span>
            {policy.regionName && (
              <span className="px-2.5 py-0.5 rounded-full bg-white text-[#8B7E74] text-[10px] font-black uppercase tracking-wider border border-[#EADFC8]/50">
                {policy.regionName}
              </span>
            )}
          </div>
          
          <h3 className="text-[17px] font-black text-[#5D564E] mb-2 leading-tight group-hover:text-[#A3C68C] transition-colors line-clamp-2">
            {policy.title}
          </h3>
          
          <p className="text-[12px] text-[#8B7E74] font-bold line-clamp-1 mt-3 flex items-center gap-1.5">
            <Heart size={12} className="text-[#F4A261]/40" fill="currentColor" />
            {policy.content || "상세 내용을 확인해보세요"}
          </p>
        </div>

        <div className="flex flex-col items-end justify-between h-full min-h-[80px]">
          <div className="w-9 h-9 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-[#A3C68C] group-hover:text-white transition-all shadow-sm">
            <ChevronRight size={20} strokeWidth={3} />
          </div>
          
          {policy.endDate && (
            <div className="mt-auto">
              <span className="text-[9px] font-black text-[#F4A261] bg-[#FFF0E3] px-2 py-1 rounded-lg border border-[#FFE4D6]">
                D-Day
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PolicyCard;