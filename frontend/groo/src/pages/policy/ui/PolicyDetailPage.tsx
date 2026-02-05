import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { policyApi } from "../../../shared/api/policy";
import type { Policy } from "../../../shared/api/policy";

const PolicyDetailPage = () => {
  const { policyId } = useParams<{ policyId: string }>();
  const navigate = useNavigate();
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

    return colors[category] || "bg-gray-100 text-gray-700";
  };

  useEffect(() => {
    const fetchPolicy = async () => {
      if (!policyId) return;

      try {
        setLoading(true);

        // API 호출
        const response = await policyApi.getPolicyDetail(Number(policyId));
        setPolicy(response.data);
      } catch (err) {
        console.error("정책 상세 조회 실패:", err);
        setError("정책 정보를 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchPolicy();
  }, [policyId]);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center font-nanum max-w-[450px] mx-auto">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (error || !policy) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center p-4 font-nanum max-w-[450px] mx-auto">
        <div className="text-center">
          <p className="text-red-500 mb-4">
            {error || "정책을 찾을 수 없습니다."}
          </p>
          <button
            onClick={() => navigate("/policy")}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] pb-20 font-nanum max-w-[450px] mx-auto">
      {/* 헤더 */}
      <div className="py-[15px] px-5">
        <div className="flex justify-between items-center">
          <div className="cursor-pointer" onClick={() => navigate("/policy")}>
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#000"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
          </div>
          <h1 className="text-lg font-bold text-gray-800 absolute left-1/2 -translate-x-1/2">
            정책 상세
          </h1>
          <div className="w-6"></div>
        </div>
      </div>

      {/* 컨텐츠 */}
      <div className="p-4 space-y-4">
        {/* 제목 및 기본 정보 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
          <div className="flex items-start justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800 flex-1 pr-4">
              {policy.title}
            </h2>
            <span className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full whitespace-nowrap">
              {getRegionName(policy.regionCode)}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {policy.category.split(",").map((cat, index) => (
              <span
                key={index}
                className={`text-sm px-3 py-1 rounded-full ${getCategoryColor(cat.trim())}`}
              >
                {cat.trim()}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-gray-500 mb-1">대상 연령</p>
              <p className="font-semibold text-gray-800">
                {policy.minAge}세 ~{" "}
                {policy.maxAge === 150 ? "제한없음" : `${policy.maxAge}세`}
              </p>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-gray-500 mb-1">신청 기간</p>
              <p className="font-semibold text-gray-800">
                {policy.startDate && policy.endDate
                  ? `${new Date(policy.startDate).toLocaleDateString("ko-KR")} ~ ${new Date(policy.endDate).toLocaleDateString("ko-KR")}`
                  : "상시"}
              </p>
            </div>
          </div>
        </div>

        {/* 정책 내용 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
          <h3 className="text-lg font-bold text-gray-800 mb-3">정책 내용</h3>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {policy.content}
          </p>
        </div>

        {/* 추가 정보 */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-4">
          <h3 className="text-lg font-bold text-gray-800 mb-3">추가 정보</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <p>
              <span className="font-semibold">정책 ID:</span>{" "}
              {policy.externalId}
            </p>
            <p>
              <span className="font-semibold">등록일:</span>{" "}
              {policy.createdAt
                ? new Date(policy.createdAt).toLocaleDateString("ko-KR")
                : "-"}
            </p>
          </div>
        </div>

        {/* 상세 페이지 이동 버튼 */}
        <div className="bg-transparent p-4">
          <a
            href={policy.detailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full bg-[#52C41A80] text-white text-center font-semibold py-4 rounded-lg hover:bg-[#8A9A6D] transition-colors"
          >
            복지로에서 자세히 보기
          </a>
        </div>
      </div>
    </div>
  );
};

export default PolicyDetailPage;
