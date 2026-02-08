import { useState } from "react";
import { Search, ChevronDown, RotateCcw, Check } from "lucide-react";
import { useAuthStore } from "../../../entities/user/model/store";

interface PolicyFilterProps {
  onFilterChange: (filters: FilterValues) => void;
}

export interface FilterValues {
  region: string;
  category: string;
}

const REGIONS = [
  { value: "", label: "전국 어디나" },
  { value: "SEOUL", label: "서울특별시" },
  { value: "BUSAN", label: "부산광역시" },
  { value: "DAEGU", label: "대구광역시" },
  { value: "INCHEON", label: "인천광역시" },
  { value: "GWANGJU", label: "광주광역시" },
  { value: "DAEJEON", label: "대전광역시" },
  { value: "ULSAN", label: "울산광역시" },
  { value: "SEJONG", label: "세종특별자치시" },
  { value: "GYEONGGI", label: "경기도" },
  { value: "GANGWON", label: "강원도" },
  { value: "CHUNGBUK", label: "충청북도" },
  { value: "CHUNGNAM", label: "충청남도" },
  { value: "JEONBUK", label: "전라북도" },
  { value: "JEONNAM", label: "전라남도" },
  { value: "GYEONGBUK", label: "경상북도" },
  { value: "GYEONGNAM", label: "경상남도" },
  { value: "JEJU", label: "제주도" },
];

const CATEGORIES = [
  { value: "", label: "전체 카테고리" },
  { value: "영유아", label: "영유아" },
  { value: "아동", label: "아동" },
  { value: "청소년", label: "청소년" },
  { value: "청년", label: "청년" },
  { value: "중장년", label: "중장년" },
  { value: "노년", label: "노년" },
  { value: "임신", label: "임신" },
  { value: "출산", label: "출산" },
];

const PolicyFilter = ({ onFilterChange }: PolicyFilterProps) => {
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const nightOptionStyle = isNightMode
    ? { backgroundColor: "#1E293B", color: "#E2E8F0" }
    : undefined;
  const [filters, setFilters] = useState<FilterValues>({
    region: "",
    category: "",
  });

  const [tempFilters, setTempFilters] = useState<FilterValues>({
    region: "",
    category: "",
  });

  const [isOpen, setIsOpen] = useState(false);

  const handleTempFilterChange = (key: keyof FilterValues, value: string) => {
    setTempFilters({ ...tempFilters, [key]: value });
  };

  const applyFilters = () => {
    setFilters(tempFilters);
    onFilterChange(tempFilters);
    setIsOpen(false);
  };

  const resetFilters = () => {
    const resetValues = { region: "", category: "" };
    setTempFilters(resetValues);
  };

  const activeFilterCount = Object.values(filters).filter(
    (v) => v !== "",
  ).length;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full py-3.5 px-6 rounded-full flex items-center justify-between transition-all duration-300 ${
          isOpen || activeFilterCount > 0
            ? isNightMode
              ? "bg-white/18 text-white border border-white/28 shadow-lg shadow-black/25"
              : "bg-[#A3C68C] text-white shadow-lg shadow-[#A3C68C]/20"
            : isNightMode
            ? "bg-white/5 backdrop-blur-md text-white/90 border border-white/12 shadow-sm hover:bg-white/10"
            : "bg-white/60 backdrop-blur-md text-[#5D564E] border border-white shadow-sm"
        }`}
      >
        <span className="flex items-center gap-2.5">
          <Search size={18} strokeWidth={3} className={isOpen || activeFilterCount > 0 ? "text-white" : (isNightMode ? "text-white/70" : "text-[#A3C68C]")} />
          <span className="text-sm font-black tracking-tight">
            원하는 조건으로 검색 {activeFilterCount > 0 && <span className="ml-1 opacity-70">({activeFilterCount})</span>}
          </span>
        </span>
        <ChevronDown size={20} strokeWidth={3} className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className={`absolute top-[110%] left-0 right-0 z-50 rounded-[32px] p-6 shadow-2xl border animate-in zoom-in-95 fade-in duration-200 origin-top backdrop-blur-xl ${isNightMode ? "bg-[#1E293B]/95 border-white/12" : "bg-white border-gray-50"}`}>
          <div className="space-y-6">
            {/* 지역 필터 */}
            <div>
              <label className={`block text-[11px] font-black uppercase tracking-widest mb-3 ml-1 ${isNightMode ? "text-white/55" : "text-[#A3C68C]"}`}>
                Region
              </label>
              <div className="relative">
                <select
                  value={tempFilters.region}
                  onChange={(e) => handleTempFilterChange("region", e.target.value)}
                  className={`w-full border-none rounded-2xl px-4 py-3 text-sm font-bold appearance-none outline-none ${isNightMode ? "bg-white/10 text-white focus:ring-2 focus:ring-white/30" : "bg-gray-50 text-[#5D564E] focus:ring-2 focus:ring-[#A3C68C]/20"}`}
                >
                  {REGIONS.map((region) => (
                    <option
                      key={region.value}
                      value={region.value}
                      style={nightOptionStyle}
                    >
                      {region.label}
                    </option>
                  ))}
                </select>
                <div className={`absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none ${isNightMode ? "text-white/60" : "text-gray-300"}`}>
                  <ChevronDown size={16} strokeWidth={3} />
                </div>
              </div>
            </div>

            {/* 카테고리 필터 */}
            <div>
              <label className={`block text-[11px] font-black uppercase tracking-widest mb-3 ml-1 ${isNightMode ? "text-white/55" : "text-[#A3C68C]"}`}>
                Category
              </label>
              <div className="relative">
                <select
                  value={tempFilters.category}
                  onChange={(e) =>
                    handleTempFilterChange("category", e.target.value)
                  }
                  className={`w-full border-none rounded-2xl px-4 py-3 text-sm font-bold appearance-none outline-none ${isNightMode ? "bg-white/10 text-white focus:ring-2 focus:ring-white/30" : "bg-gray-50 text-[#5D564E] focus:ring-2 focus:ring-[#A3C68C]/20"}`}
                >
                  {CATEGORIES.map((category) => (
                    <option
                      key={category.value}
                      value={category.value}
                      style={nightOptionStyle}
                    >
                      {category.label}
                    </option>
                  ))}
                </select>
                <div className={`absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none ${isNightMode ? "text-white/60" : "text-gray-300"}`}>
                  <ChevronDown size={16} strokeWidth={3} />
                </div>
              </div>
            </div>

            {/* 버튼 영역 */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={resetFilters}
                className={`flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl transition-all font-bold text-sm active:scale-95 ${isNightMode ? "bg-white/10 text-white/80 hover:bg-white/20" : "bg-gray-50 text-[#8B7E74] hover:bg-gray-100"}`}
              >
                <RotateCcw size={16} strokeWidth={3} />
              </button>
              <button
                onClick={applyFilters}
                className={`flex-1 py-3.5 rounded-2xl shadow-lg transition-all font-black text-sm flex items-center justify-center gap-2 active:scale-[0.98] ${isNightMode ? "bg-white text-[#0F172A] shadow-black/30 hover:bg-white/90" : "text-white bg-[#5D564E] shadow-[#5D564E]/20 hover:bg-[#6D665E]"}`}
              >
                <Check size={18} strokeWidth={3} />
                조건 적용하기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PolicyFilter;
