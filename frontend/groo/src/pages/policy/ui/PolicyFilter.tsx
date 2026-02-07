import { useState } from "react";
import { Search, ChevronDown, RotateCcw, Check } from "lucide-react";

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
    setFilters(resetValues);
    onFilterChange(resetValues);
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
            ? "bg-[#A3C68C] text-white shadow-lg shadow-[#A3C68C]/20"
            : "bg-white/60 backdrop-blur-md text-[#5D564E] border border-white shadow-sm"
        }`}
      >
        <span className="flex items-center gap-2.5">
          <Search size={18} strokeWidth={3} className={isOpen || activeFilterCount > 0 ? "text-white" : "text-[#A3C68C]"} />
          <span className="text-sm font-black tracking-tight">
            원하는 조건으로 검색 {activeFilterCount > 0 && <span className="ml-1 opacity-70">({activeFilterCount})</span>}
          </span>
        </span>
        <ChevronDown size={20} strokeWidth={3} className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <div className="absolute top-[110%] left-0 right-0 z-50 bg-white rounded-[32px] p-6 shadow-2xl border border-gray-50 animate-in zoom-in-95 fade-in duration-200 origin-top">
          <div className="space-y-6">
            {/* 지역 필터 */}
            <div>
              <label className="block text-[11px] font-black text-[#A3C68C] uppercase tracking-widest mb-3 ml-1">
                Region
              </label>
              <div className="relative">
                <select
                  value={tempFilters.region}
                  onChange={(e) => handleTempFilterChange("region", e.target.value)}
                  className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-[#5D564E] focus:ring-2 focus:ring-[#A3C68C]/20 appearance-none outline-none"
                >
                  {REGIONS.map((region) => (
                    <option key={region.value} value={region.value}>
                      {region.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-300">
                  <ChevronDown size={16} strokeWidth={3} />
                </div>
              </div>
            </div>

            {/* 카테고리 필터 */}
            <div>
              <label className="block text-[11px] font-black text-[#A3C68C] uppercase tracking-widest mb-3 ml-1">
                Category
              </label>
              <div className="relative">
                <select
                  value={tempFilters.category}
                  onChange={(e) =>
                    handleTempFilterChange("category", e.target.value)
                  }
                  className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 text-sm font-bold text-[#5D564E] focus:ring-2 focus:ring-[#A3C68C]/20 appearance-none outline-none"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-300">
                  <ChevronDown size={16} strokeWidth={3} />
                </div>
              </div>
            </div>

            {/* 버튼 영역 */}
            <div className="flex gap-2 pt-2">
              <button
                onClick={resetFilters}
                className="flex items-center justify-center gap-2 bg-gray-50 text-[#8B7E74] py-3.5 px-4 rounded-2xl hover:bg-gray-100 transition-all font-bold text-sm active:scale-95"
              >
                <RotateCcw size={16} strokeWidth={3} />
              </button>
              <button
                onClick={applyFilters}
                className="flex-1 bg-[#5D564E] text-white py-3.5 rounded-2xl shadow-lg shadow-[#5D564E]/20 transition-all font-black text-sm flex items-center justify-center gap-2 active:scale-[0.98]"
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
