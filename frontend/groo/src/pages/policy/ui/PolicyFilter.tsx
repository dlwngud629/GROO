import { useState } from "react";

interface PolicyFilterProps {
  onFilterChange: (filters: FilterValues) => void;
}

export interface FilterValues {
  region: string;
  category: string;
}

const REGIONS = [
  { value: "", label: "전체" },
  { value: "SEOUL", label: "서울" },
  { value: "BUSAN", label: "부산" },
  { value: "DAEGU", label: "대구" },
  { value: "INCHEON", label: "인천" },
  { value: "GWANGJU", label: "광주" },
  { value: "DAEJEON", label: "대전" },
  { value: "ULSAN", label: "울산" },
  { value: "SEJONG", label: "세종" },
  { value: "GYEONGGI", label: "경기" },
  { value: "GANGWON", label: "강원" },
  { value: "CHUNGBUK", label: "충북" },
  { value: "CHUNGNAM", label: "충남" },
  { value: "JEONBUK", label: "전북" },
  { value: "JEONNAM", label: "전남" },
  { value: "GYEONGBUK", label: "경북" },
  { value: "GYEONGNAM", label: "경남" },
  { value: "JEJU", label: "제주" },
];

const CATEGORIES = [
  { value: "", label: "전체" },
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
    <div className="mb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-[#52C41A90] text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-between"
      >
        <span className="flex items-center gap-2">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          필터 {activeFilterCount > 0 && `(${activeFilterCount})`}
        </span>
        <span>{isOpen ? "▲" : "▼"}</span>
      </button>

      {isOpen && (
        <div className="mt-3 bg-white border border-gray-200 rounded-lg p-4 space-y-4">
          {/* 지역 필터 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              지역
            </label>
            <select
              value={tempFilters.region}
              onChange={(e) => handleTempFilterChange("region", e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#52C41A]"
            >
              {REGIONS.map((region) => (
                <option key={region.value} value={region.value}>
                  {region.label}
                </option>
              ))}
            </select>
          </div>

          {/* 카테고리 필터 */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              카테고리
            </label>
            <select
              value={tempFilters.category}
              onChange={(e) =>
                handleTempFilterChange("category", e.target.value)
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#52C41A]"
            >
              {CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>

          {/* 버튼 영역 */}
          <div className="flex gap-2">
            <button
              onClick={resetFilters}
              className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition-colors"
            >
              초기화
            </button>
            <button
              onClick={applyFilters}
              className="flex-1 bg-[#52C41A] text-white py-2 rounded-lg hover:opacity-90 transition-all font-semibold"
            >
              적용
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PolicyFilter;
