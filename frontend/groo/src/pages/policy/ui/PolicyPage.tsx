import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import BottomNav from "../../../widgets/BottomNav/ui/BottomNav";
import PolicyCard from "./PolicyCard";
import PolicyFilter from "./PolicyFilter";
import type { FilterValues } from "./PolicyFilter";
import CustomToggle from "./CustomToggle";
import { policyApi } from "../../../shared/api/policy";
import type { Policy } from "../../../shared/api/policy";
import { childApi } from "../../../shared/api/child";
import type { ChildData } from "../../../shared/api/child";
import { useAuthStore } from "../../../entities/user/model/store";

// 임시 Mock 데이터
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

const PolicyPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [allPolicies, setAllPolicies] = useState<Policy[]>([]);
  const [displayedPolicies, setDisplayedPolicies] = useState<Policy[]>([]);
  const [children, setChildren] = useState<ChildData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isCustomMode, setIsCustomMode] = useState(false);
  const [filters, setFilters] = useState<FilterValues>({
    region: "",
    category: "",
  });

  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // 자녀 나이 계산
  const calculateAge = (birthDate: string): number => {
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }
    return age;
  };

  // 정책 데이터 가져오기
  const fetchPolicies = useCallback(
    async (page: number = 0) => {
      try {
        const params: {
          page: number;
          size: number;
          sort: "latest" | "deadline";
          region?: string;
          category?: string;
        } = {
          page,
          size: 20,
          sort: "latest",
        };

        // 필터 적용
        if (filters.region) params.region = filters.region;
        if (filters.category) params.category = filters.category;

        const response = await policyApi.getPolicies(params);

        setAllPolicies(response.data.content);
        setCurrentPage(response.data.number);
        setTotalPages(response.data.totalPages);

        return response.data.content;
      } catch (err) {
        console.error("정책 조회 실패:", err);
        throw err;
      }
    },
    [filters],
  );

  // 초기 데이터 로드
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);

        // 임시 Mock 데이터 사용
        setAllPolicies(MOCK_POLICIES);
        setTotalPages(1);
        setCurrentPage(0);

        // 자녀 정보 가져오기 (실제 API 호출)
        try {
          const childrenResponse = await childApi.getChildren();
          setChildren(childrenResponse.data);
        } catch (err) {
          console.log("자녀 정보 조회 실패 (Mock 데이터 사용 중)");
        }
      } catch (err) {
        console.error("데이터 로드 실패:", err);
        setError("데이터를 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // 맞춤 정책 가져오기
  const fetchCustomPolicies = async () => {
    if (!user?.memberId) {
      setError("로그인이 필요합니다.");
      return;
    }

    try {
      setLoading(true);
      const response = await policyApi.getRecommendedPolicies(user.memberId);
      setAllPolicies(response.data.content);
    } catch (err) {
      console.error("맞춤 정책 조회 실패:", err);
      setError("맞춤 정책을 불러오는데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  // 필터 및 맞춤 모드에 따른 정책 필터링
  useEffect(() => {
    let filtered = [...allPolicies];

    // 맞춤 모드일 때 자녀 나이 및 사용자 지역에 맞는 정책만 표시
    if (isCustomMode && children.length > 0 && user) {
      filtered = filtered.filter((policy) => {
        // 자녀 나이 체크
        const matchesAge = children.some((child) => {
          const age = calculateAge(child.birthDate);
          return age >= policy.minAge && age <= policy.maxAge;
        });

        // 사용자 지역 체크
        const matchesRegion = policy.region === user.region;

        return matchesAge && matchesRegion;
      });
    }

    setDisplayedPolicies(filtered);
  }, [allPolicies, isCustomMode, filters, children, user]);

  // 맞춤 토글 변경
  const handleToggleCustomMode = () => {
    if (!user) {
      alert("로그인이 필요합니다.");
      return;
    }
    if (children.length === 0) {
      alert("자녀 정보를 먼저 등록해주세요.");
      return;
    }

    const newMode = !isCustomMode;
    setIsCustomMode(newMode);

    if (newMode) {
      fetchCustomPolicies();
    } else {
      fetchPolicies();
    }
  };

  // 필터 변경
  const handleFilterChange = (newFilters: FilterValues) => {
    setFilters(newFilters);
    setCurrentPage(0);
    fetchPolicies(0);
  };

  // 페이지 변경
  const handlePageChange = (page: number) => {
    fetchPolicies(page);
    // 스크롤을 상단으로 이동
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // 정책 카드 클릭
  const handlePolicyClick = (policyId: number) => {
    navigate(`/policy/${policyId}`);
  };

  // 페이지 번호 생성 함수
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);

    if (endPage - startPage < maxVisiblePages - 1) {
      startPage = Math.max(0, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  };

  if (loading && allPolicies.length === 0) {
    return (
      <div className="bg-white h-screen font-['NanumSquareNeo',sans-serif] flex items-center justify-center max-w-[450px] mx-auto">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#50483D] mx-auto"></div>
          <p className="mt-4 text-gray-600">정책 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white h-screen font-['NanumSquareNeo',sans-serif] relative flex flex-col overflow-hidden w-full max-w-[450px] mx-auto">
      {/* 상단 고정 영역 */}
      <div className="bg-white z-10 flex-shrink-0 sticky top-0">
        {/* 상단 헤더 */}
        <div className="flex items-center justify-between mt-5 mb-10 h-[50px] px-5 relative">
          <div className="w-[35px]"></div>
          <img
            src="/Logo_groo.png"
            alt="Groo"
            className="h-[35px] object-contain block absolute left-1/2 -translate-x-1/2"
          />
          <div className="w-[35px]"></div>
        </div>

        {/* 내 맞춤 정책 토글 영역 */}
        <div className="flex items-center justify-end gap-3 px-5 pb-[10px]">
          <span className="text-lg text-[#50483D] font-semibold">
            내 맞춤 정책
          </span>
          <CustomToggle
            isOn={isCustomMode}
            onToggle={handleToggleCustomMode}
            disabled={!user || children.length === 0}
          />
        </div>

        <div className="h-px bg-[#50483D] mx-5"></div>
      </div>

      {/* 스크롤 가능한 컨텐츠 영역 */}
      <div className="flex-1 overflow-y-auto pb-[100px]">
        <div className="py-[10px] px-5">
          {/* 필터 */}
          {!isCustomMode && (
            <PolicyFilter onFilterChange={handleFilterChange} />
          )}

          {/* 에러 메시지 */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {/* 정책 안내 */}
          {isCustomMode && children.length > 0 && (
            <div className="bg-[#F5F9F6] border border-[#50483D]/20 px-4 py-3 rounded-lg mb-4">
              <p className="text-sm text-[#50483D]">
                <strong>{children.map((c) => c.nickname).join(", ")}</strong>{" "}
                자녀의 나이와 <strong>{user?.region}</strong> 지역에 맞는 정책을
                보여드립니다.
              </p>
            </div>
          )}

          {/* 정책 목록 */}
          {displayedPolicies.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg mb-2">🔍</p>
              <p className="text-gray-600">
                {isCustomMode
                  ? "맞춤 정책이 없습니다."
                  : "검색 결과가 없습니다."}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                필터를 조정하거나 검색어를 변경해보세요.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {displayedPolicies.map((policy) => (
                  <PolicyCard
                    key={policy.policyId}
                    policy={policy}
                    onClick={() => handlePolicyClick(policy.policyId)}
                  />
                ))}
              </div>

              {/* 페이지네이션 */}
              {!isCustomMode && totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8 mb-4">
                  {/* 이전 페이지 버튼 */}
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 0}
                    className="px-3 py-1 rounded-md text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
                  >
                    ←
                  </button>

                  {/* 페이지 번호들 */}
                  {getPageNumbers().map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        currentPage === pageNum
                          ? "bg-[#50483D] text-white"
                          : "hover:bg-gray-100 text-gray-700"
                      }`}
                    >
                      {pageNum + 1}
                    </button>
                  ))}

                  {/* 다음 페이지 버튼 */}
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages - 1}
                    className="px-3 py-1 rounded-md text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 transition-colors"
                  >
                    →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default PolicyPage;
