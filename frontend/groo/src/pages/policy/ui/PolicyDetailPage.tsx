import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { policyApi } from "../../../shared/api/policy";
import type { Policy } from "../../../shared/api/policy";

// 임시 Mock 데이터 (PolicyPage와 동일)
const MOCK_POLICIES: Policy[] = [
  {
    policyId: 1704,
    title: "아산시 출생축하금 지원",
    content:
      "① 출산율이 낮아지는 사회문제에 적극적으로 대처하기 위하여 출산을 장려하고 양육을 지원하여 시민의 삶의 질 향상과 지역사회의 지속적인 발전에 기여\n② 저출생으로 인한 인구 감소에 선제적으로 대비하고 출산 친화 분위기 제고 및 다자녀 가정의 경제적 부담 경감",
    category: "영유아,임신,출산",
    region: "CHUNGNAM",
    minAge: 0,
    maxAge: 1,
    startDate: null,
    endDate: null,
    detailUrl:
      "https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=WLF00005050",
    externalId: "WLF00005050",
    createdAt: "2026-02-02T14:16:19.505784",
  },
  {
    policyId: 1705,
    title: "산후조리비용 지원사업",
    content:
      "출산 산모의 산후조리를 도와 산후회복과 신생아의 양육을 지원하여 출산가정의 경제적 부담 경감과 모성건강 도모",
    category: "임신,출산,청년",
    region: "GYEONGNAM",
    minAge: 0,
    maxAge: 1,
    startDate: null,
    endDate: null,
    detailUrl:
      "https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=WLF00004771",
    externalId: "WLF00004771",
    createdAt: "2026-02-02T14:16:20.874875",
  },
  {
    policyId: 1706,
    title: "충주시 다자녀 가정 입학지원금 지원 사업",
    content:
      "다자녀 가정의 양육에 따른 경제적 부담 완화 및 안정적 양육환경 조성",
    category: "아동,청소년",
    region: "CHUNGBUK",
    minAge: 0,
    maxAge: 150,
    startDate: null,
    endDate: null,
    detailUrl:
      "https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=WLF00004695",
    externalId: "WLF00004695",
    createdAt: "2026-02-02T14:16:22.229972",
  },
  {
    policyId: 1707,
    title: "천안시 아빠 육아휴직 장려금 지원",
    content:
      "육아휴직에 따른 소득감소분 보전으로 남성의 육아휴직 사용률 증진 및 양성평등 양육 문화 확산\n여성의 경력단절 예방및 남성육아참여 확대로 일가정 균형 실현",
    category: "임신,출산",
    region: "CHUNGNAM",
    minAge: 0,
    maxAge: 150,
    startDate: null,
    endDate: null,
    detailUrl:
      "https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=WLF00001994",
    externalId: "WLF00001994",
    createdAt: "2026-02-02T14:16:23.612385",
  },
  {
    policyId: 1708,
    title: "저소득층 기저귀·조제분유 지원사업",
    content:
      "저소득층 영아(0~24개월)가정의 육아 필수재인 기저귀 및 조제분유 지원을 통해 경제적 부담 경감 및 아이 낳기 좋은 환경을 조성하고자 함",
    category: "영유아",
    region: "CHUNGBUK",
    minAge: 0,
    maxAge: 24,
    startDate: null,
    endDate: null,
    detailUrl:
      "https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=WLF00002404",
    externalId: "WLF00002404",
    createdAt: "2026-02-02T14:16:24.997501",
  },
  {
    policyId: 1709,
    title: "산모 신생아 건강관리 지원사업(추가형)",
    content:
      "출산가정에 건강관리사를 파견하여 산모의 산후 회복과 신생아의 양육을 지원하고, 출산가정의 경제적 부담을 경감",
    category: "영유아,임신,출산",
    region: "GYEONGGI",
    minAge: 0,
    maxAge: 1,
    startDate: null,
    endDate: null,
    detailUrl:
      "https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=WLF00001366",
    externalId: "WLF00001366",
    createdAt: "2026-02-02T14:16:26.369128",
  },
  {
    policyId: 1710,
    title: "초등학교 입학축하금 지원",
    content: "취학 아동가정의 입학준비 경제적부담 경감",
    category: "아동",
    region: "GYEONGNAM",
    minAge: 7,
    maxAge: 12,
    startDate: null,
    endDate: null,
    detailUrl:
      "https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=WLF00002934",
    externalId: "WLF00002934",
    createdAt: "2026-02-02T14:16:27.743525",
  },
  {
    policyId: 1711,
    title: "출생축하용품지원",
    content: "출산장려분위기 조성과 출산을 축하하기 위하여 지원하는 일정물품",
    category: "영유아",
    region: "CHUNGNAM",
    minAge: 0,
    maxAge: 1,
    startDate: null,
    endDate: null,
    detailUrl:
      "https://www.bokjiro.go.kr/ssis-tbu/twataa/wlfareInfo/moveTWAT52011M.do?wlfareInfoId=WLF00001685",
    externalId: "WLF00001685",
    createdAt: "2026-02-02T14:16:29.121801",
  },
];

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

        // 먼저 Mock 데이터에서 찾기
        const mockPolicy = MOCK_POLICIES.find(
          (p) => p.policyId === Number(policyId),
        );

        if (mockPolicy) {
          setPolicy(mockPolicy);
        } else {
          // Mock 데이터에 없으면 API 호출
          const response = await policyApi.getPolicyDetail(Number(policyId));
          setPolicy(response.data);
        }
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
              {getRegionName(policy.region)}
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
              {new Date(policy.createdAt).toLocaleDateString("ko-KR")}
            </p>
          </div>
        </div>

        {/* 상세 페이지 이동 버튼 */}
        <div className="bg-transparent p-4">
          <a
            href={policy.detailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full bg-[#A9B591] text-white text-center font-semibold py-4 rounded-lg hover:bg-[#8A9A6D] transition-colors"
          >
            복지로에서 자세히 보기
          </a>
        </div>
      </div>
    </div>
  );
};

export default PolicyDetailPage;
