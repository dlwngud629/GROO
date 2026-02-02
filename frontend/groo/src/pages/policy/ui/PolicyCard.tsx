import type { Policy } from "../../../shared/api/policy";

interface PolicyCardProps {
  policy: Policy;
  onClick: () => void;
}

const PolicyCard = ({ policy, onClick }: PolicyCardProps) => {
  // 카테고리 배지 색상
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      영유아: "bg-pink-100 text-pink-700",
      아동: "bg-blue-100 text-blue-700",
      청소년: "bg-purple-100 text-purple-700",
      청년: "bg-green-100 text-green-700",
      중장년: "bg-yellow-100 text-yellow-700",
      노년: "bg-gray-100 text-gray-700",
      임신: "bg-rose-100 text-rose-700",
      출산: "bg-orange-100 text-orange-700",
    };

    // 쉼표로 구분된 카테고리 중 첫 번째만 색상 적용
    const firstCategory = category.split(",")[0];
    return colors[firstCategory] || "bg-gray-100 text-gray-700";
  };

  // 지역명 간소화
  const getRegionName = (region: string) => {
    const regionMap: Record<string, string> = {
      SEOUL: "서울",
      BUSAN: "부산",
      DAEGU: "대구",
      INCHEON: "인천",
      GWANGJU: "광주",
      DAEJEON: "대전",
      ULSAN: "울산",
      SEJONG: "세종",
      GYEONGGI: "경기",
      GANGWON: "강원",
      CHUNGBUK: "충북",
      CHUNGNAM: "충남",
      JEONBUK: "전북",
      JEONNAM: "전남",
      GYEONGBUK: "경북",
      GYEONGNAM: "경남",
      JEJU: "제주",
    };
    return regionMap[region] || region;
  };

  return (
    <div
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-lg p-4 mb-3 cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-bold text-lg text-gray-800 flex-1 pr-2">
          {policy.title}
        </h3>
        <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full whitespace-nowrap">
          {getRegionName(policy.region)}
        </span>
      </div>

      <div className="flex flex-wrap gap-1 mb-3">
        {policy.category.split(",").map((cat, index) => (
          <span
            key={index}
            className={`text-xs px-2 py-1 rounded-full ${getCategoryColor(cat.trim())}`}
          >
            {cat.trim()}
          </span>
        ))}
      </div>

      <p className="text-sm text-gray-600 line-clamp-2 mb-3">
        {policy.content}
      </p>

      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>
          대상: {policy.minAge}세 ~{" "}
          {policy.maxAge === 150 ? "제한없음" : `${policy.maxAge}세`}
        </span>
        {policy.endDate && (
          <span className="text-red-500 font-semibold">
            마감: {new Date(policy.endDate).toLocaleDateString("ko-KR")}
          </span>
        )}
      </div>
    </div>
  );
};

export default PolicyCard;
