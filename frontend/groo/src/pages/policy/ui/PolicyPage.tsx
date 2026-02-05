import { useEffect, useState, useCallback, useRef } from "react";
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
import { usePolicyStore } from "../../../entities/policy/model/store";
import Modal from "../../../shared/ui/Modal/Modal";

const ITEMS_PER_PAGE = 20;

const PolicyPage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    allPolicies: cachedPolicies,
    isLoaded: isCacheLoaded,
    setPolicies: setCachedPolicies,
  } = usePolicyStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [allPolicies, setAllPolicies] = useState<Policy[]>([]);
  const [displayedPolicies, setDisplayedPolicies] = useState<Policy[]>([]);
  const [children, setChildren] = useState<ChildData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (msg: string) => {
    setModalMessage(msg);
    setIsModalOpen(true);
  };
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
    async (page: number = 0, customFilters?: FilterValues) => {
      try {
        const activeFilters = customFilters || { region: "", category: "" };

        // 캐시된 데이터가 있고 필터가 없으면 캐시 사용
        if (
          isCacheLoaded &&
          cachedPolicies.length > 0 &&
          !activeFilters.region &&
          !activeFilters.category
        ) {
          setAllPolicies(cachedPolicies);
          const itemsPerPage = 20;
          setCurrentPage(0);
          setTotalPages(Math.ceil(cachedPolicies.length / itemsPerPage));
          return cachedPolicies;
        }

        const params: {
          page: number;
          size: number;
          sort: "latest" | "deadline";
          region?: string;
          category?: string;
        } = {
          page: 0,
          size: 1000,
          sort: "latest",
        };

        // 지역 필터만 백엔드에 전달 (카테고리는 프론트엔드에서 필터링)
        if (activeFilters.region) params.region = activeFilters.region;

        const response = await policyApi.getPolicies(params);

        let filteredPolicies = response.data.content;

        // 카테고리 필터링: 선택한 카테고리가 정책의 카테고리에 포함되어 있는지 확인
        if (activeFilters.category) {
          filteredPolicies = filteredPolicies.filter((policy) =>
            policy.category.includes(activeFilters.category),
          );
        }

        // 필터가 없으면 캐시에 저장
        if (!activeFilters.region && !activeFilters.category) {
          setCachedPolicies(filteredPolicies);
        }

        setAllPolicies(filteredPolicies);
        const itemsPerPage = 20;
        setCurrentPage(0);
        setTotalPages(Math.ceil(filteredPolicies.length / itemsPerPage));

        return filteredPolicies;
      } catch (err) {
        console.error("정책 조회 실패:", err);
        throw err;
      }
    },
    [isCacheLoaded, cachedPolicies, setCachedPolicies],
  );

  // 초기 데이터 로드
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);

        // 캐시된 데이터가 있으면 캐시 사용 (API 호출 없음)
        if (isCacheLoaded && cachedPolicies.length > 0) {
          setAllPolicies(cachedPolicies);
          setTotalPages(Math.ceil(cachedPolicies.length / ITEMS_PER_PAGE));
          setCurrentPage(0);
          const startIdx = 0;
          const endIdx = ITEMS_PER_PAGE;
          setDisplayedPolicies(cachedPolicies.slice(startIdx, endIdx));
        } else {
          // 캐시가 없으면 API 호출
          const policies = await fetchPolicies(0);
          const startIdx = 0;
          const endIdx = ITEMS_PER_PAGE;
          setDisplayedPolicies(policies.slice(startIdx, endIdx));
        }

        // 자녀 정보 가져오기
        try {
          const childrenResponse = await childApi.getChildren();
          setChildren(childrenResponse.data);
        } catch (err) {
          console.log("자녀 정보 조회 실패");
        }
      } catch (err) {
        console.error("데이터 로드 실패:", err);
        setError("데이터를 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    // 맞춤 모드가 아닐 때만 초기 로드
    if (!isCustomMode) {
      fetchInitialData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCacheLoaded]); // 캐시 로드 상태가 변경될 때 실행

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
      setDisplayedPolicies(response.data.content);
    } catch (err) {
      console.error("맞춤 정책 조회 실패:", err);
      setError("맞춤 정책을 불러오는데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  // 맞춤 토글 변경
  const handleToggleCustomMode = async () => {
    if (!user) {
      showAlert("로그인이 필요합니다.");
      return;
    }
    if (children.length === 0) {
      showAlert("자녀 정보를 먼저 등록해주세요.");
      return;
    }

    const newMode = !isCustomMode;
    setIsCustomMode(newMode);

    try {
      setLoading(true);
      if (newMode) {
        // 맞춤 모드 ON: 맞춤 정책 가져오기
        const response = await policyApi.getRecommendedPolicies(user.memberId);
        setAllPolicies(response.data.content);
        setDisplayedPolicies(response.data.content);
        setCurrentPage(0);
        setTotalPages(Math.ceil(response.data.content.length / ITEMS_PER_PAGE));
      } else {
        // 맞춤 모드 OFF: 캐시된 일반 정책 사용
        if (isCacheLoaded && cachedPolicies.length > 0) {
          setAllPolicies(cachedPolicies);
          setTotalPages(Math.ceil(cachedPolicies.length / ITEMS_PER_PAGE));
          setCurrentPage(0);
          const startIdx = 0;
          const endIdx = ITEMS_PER_PAGE;
          setDisplayedPolicies(cachedPolicies.slice(startIdx, endIdx));
        } else {
          const policies = await fetchPolicies(0);
          const startIdx = 0;
          const endIdx = ITEMS_PER_PAGE;
          setDisplayedPolicies(policies.slice(startIdx, endIdx));
        }
      }

      // 스크롤 맨 위로
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    } catch (err) {
      console.error("정책 조회 실패:", err);
      setError("정책을 불러오는데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  // 필터 변경
  const handleFilterChange = async (newFilters: FilterValues) => {
    // 맞춤 모드일 때는 필터 변경 무시
    if (isCustomMode) {
      return;
    }

    setFilters(newFilters);
    setCurrentPage(0);
    const policies = await fetchPolicies(0, newFilters);
    const startIdx = 0;
    const endIdx = ITEMS_PER_PAGE;
    setDisplayedPolicies(policies.slice(startIdx, endIdx));

    // 스크롤 맨 위로
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  // 페이지 변경 (프론트엔드 페이지네이션)
  const handlePageChange = (page: number) => {
    // 맞춤 모드일 때는 페이지 변경 무시
    if (isCustomMode) {
      return;
    }

    setCurrentPage(page);
    const startIdx = page * ITEMS_PER_PAGE;
    const endIdx = startIdx + ITEMS_PER_PAGE;
    setDisplayedPolicies(allPolicies.slice(startIdx, endIdx));

    // 스크롤 맨 위로
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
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
      <div className="bg-[#F5F5F5] h-screen font-['NanumBarunGothic',sans-serif] flex items-center justify-center max-w-[450px] mx-auto">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#50483D] mx-auto"></div>
          <p className="mt-4 text-gray-600">정책 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F5F5] h-screen font-['NanumBarunGothic',sans-serif] flex flex-col overflow-hidden w-full max-w-[450px] mx-auto fixed inset-0">
      {/* 상단 고정 영역 */}
      <div className="bg-[#F5F5F5] flex-shrink-0">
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

        {/* 필터 영역 */}
        <div className="px-5 pb-[10px]">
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
            <div className="bg-[#F5F9F6] border border-[#50483D]/20 px-4 py-3 rounded-lg">
              <p className="text-sm text-[#50483D]">
                <strong>{children.map((c) => c.nickname).join(", ")}</strong>{" "}
                자녀의 나이와 <strong>{user?.region}</strong> 지역에 맞는 정책을
                보여드립니다.
              </p>
            </div>
          )}
        </div>

        <div className="h-px bg-[#52C41A] mx-5"></div>
      </div>

      {/* 정책 카드 목록만 스크롤 가능 */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto min-h-0 pb-[100px] px-5 pt-[10px]"
      >
        {/* 정책 목록 */}
        {displayedPolicies.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg mb-2">🔍</p>
            <p className="text-gray-600">
              {isCustomMode ? "맞춤 정책이 없습니다." : "검색 결과가 없습니다."}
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
                  className="px-3 py-1 rounded-md text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#52C41A] transition-colors"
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
                        ? "bg-[#52C41A80] text-white"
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

      <BottomNav />
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default PolicyPage;
