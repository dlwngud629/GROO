import React from "react";
import type { Policy } from "../../../shared/api/policy";
import { ChevronRight, Heart } from "lucide-react";
import { useAuthStore } from "../../../entities/user/model/store";

interface PolicyCardProps {
  policy: Policy;
  onClick: () => void;
}

const PolicyCard: React.FC<PolicyCardProps> = ({ policy, onClick }) => {
  const isNightMode = useAuthStore((state) => state.isNightMode);
  // 카테고리별 아기자기한 색상 매핑
  const getCategoryStyle = (category: string) => {
    const firstCat = category.split(",")[0].trim();
    const styleMap: Record<string, string> = {
      영유아: isNightMode ? "bg-[#A3C68C]/20 text-[#DDF2D1]" : "bg-[#E6F5EB] text-[#A3C68C]",
      아동: isNightMode ? "bg-[#8EA6E8]/24 text-[#DDE7FF]" : "bg-blue-50 text-blue-400",
      청소년: isNightMode ? "bg-[#B9A4E3]/24 text-[#E8DEFF]" : "bg-purple-50 text-purple-400",
      청년: isNightMode ? "bg-[#7DBD9A]/24 text-[#D9F0E4]" : "bg-green-50 text-green-400",
      임신: isNightMode ? "bg-[#F4A261]/20 text-[#FFE2C6]" : "bg-[#FFF0E3] text-[#F4A261]",
      출산: isNightMode ? "bg-[#D6A5C7]/24 text-[#F7DFF0]" : "bg-orange-50 text-orange-400",
    };
    return styleMap[firstCat] || (isNightMode ? "bg-white/12 text-white/80" : "bg-gray-50 text-gray-400");
  };

  return (
    <div
      onClick={onClick}
      className={`rounded-[32px] p-6 shadow-sm border transition-all active:scale-[0.98] cursor-pointer group relative overflow-hidden ${
        isNightMode
          ? "bg-white/5 border-white/10 hover:bg-white/10 hover:shadow-[0_12px_24px_rgba(15,23,42,0.35)]"
          : "bg-white border-white hover:shadow-md"
      }`}
    >
      {/* Deco Tag - Diary Index style */}
      <div className={`absolute top-0 right-12 w-8 h-1.5 rounded-full ${isNightMode ? "bg-white/25" : "bg-[#A3C68C]/10"}`} />

      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          {/* Badges */}
          <div className="flex flex-wrap gap-2 mb-3">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${getCategoryStyle(policy.category)}`}>
              {policy.category.split(",")[0]}
            </span>
            {policy.regionName && (
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${isNightMode ? "bg-white/10 text-white/80 border-white/20" : "bg-white text-[#8B7E74] border-[#EADFC8]/50"}`}>
                {policy.regionName}
              </span>
            )}
          </div>
          
          <h3 className={`text-[17px] font-black mb-2 leading-tight transition-colors line-clamp-2 ${isNightMode ? "text-white group-hover:text-[#DDE7FF]" : "text-[#5D564E] group-hover:text-[#A3C68C]"}`}>
            {policy.title}
          </h3>
          
          <p className={`text-[12px] font-bold line-clamp-1 mt-3 flex items-center gap-1.5 ${isNightMode ? "text-white/65" : "text-[#8B7E74]"}`}>
            <Heart size={12} className={isNightMode ? "text-white/45" : "text-[#F4A261]/40"} fill="currentColor" />
            {policy.content || "상세 내용을 확인해보세요"}
          </p>
        </div>

        <div className="flex flex-col items-end justify-between h-full min-h-[80px]">
          <div className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-all shadow-sm ${isNightMode ? "bg-white/10 text-white/55 group-hover:bg-white/20 group-hover:text-white" : "bg-gray-50 text-gray-300 group-hover:bg-[#A3C68C] group-hover:text-white"}`}>
            <ChevronRight size={20} strokeWidth={3} />
          </div>
          
          {policy.endDate && (
            <div className="mt-auto">
              <span className={`text-[9px] font-black px-2 py-1 rounded-lg border ${isNightMode ? "text-[#FFE2C6] bg-white/10 border-white/20" : "text-[#F4A261] bg-[#FFF0E3] border-[#FFE4D6]"}`}>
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
