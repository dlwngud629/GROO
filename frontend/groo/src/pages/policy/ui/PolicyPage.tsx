import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronRight } from "lucide-react";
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
  const hasInitializedRef = useRef(false);

  const [displayedPolicies, setDisplayedPolicies] = useState<Policy[]>([]);
  const [children, setChildren] = useState<ChildData[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const [isCustomMode, setIsCustomMode] = useState(false);
  const [filters, setFilters] = useState<FilterValues>({ region: "", category: "" });
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const showAlert = (msg: string) => { setModalMessage(msg); setIsModalOpen(true); };
  const scrollToTop = () => { if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0; };

  const fetchGeneralPolicies = useCallback(async (page: number, activeFilters: FilterValues) => {
    try {
      const params: any = { page, size: ITEMS_PER_PAGE, sort: "latest" };
      if (activeFilters.region) params.region = activeFilters.region;
      if (activeFilters.category) params.category = activeFilters.category;

      const response = await policyApi.getPolicies(params);
      const pageContent = response.data.content || [];
      setDisplayedPolicies(pageContent);
      setCurrentPage(response.data.number ?? page);
      setTotalPages(Math.max(1, response.data.totalPages || 1));

      if (page === 0 && !activeFilters.region && !activeFilters.category) {
        setCachedPolicies(pageContent);
      }
    } catch (e) {
      console.error(e);
    }
  }, [setCachedPolicies]);

  const fetchRecommendedPolicies = useCallback(async (page: number) => {
    try {
      const response = await policyApi.getRecommendedPolicies({ page, size: ITEMS_PER_PAGE });
      const pageContent = response.data.content || [];
      setDisplayedPolicies(pageContent);
      setCurrentPage(response.data.number ?? page);
      setTotalPages(Math.max(1, response.data.totalPages || 1));
    } catch (e) {
      console.error(e);
    }
  }, []);

  // 초기 로드: 캐시가 있으면 즉시 렌더링하고, 첫 페이지 메타(totalPages 등)는 항상 서버에서 갱신한다.
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    if (isCacheLoaded && cachedPolicies.length > 0) {
      setDisplayedPolicies(cachedPolicies);
    }

    setLoading(true);
    fetchGeneralPolicies(0, { region: "", category: "" }).finally(() => setLoading(false));

    childApi.getChildren().then(res => setChildren(res.data)).catch(() => {});
  }, [cachedPolicies, fetchGeneralPolicies, isCacheLoaded]);

  const handleToggleCustomMode = async () => {
    if (!user || children.length === 0) {
      showAlert(children.length === 0 ? "자녀 정보를 먼저 등록해주세요." : "로그인이 필요합니다.");
      return;
    }
    const newMode = !isCustomMode;
    setIsCustomMode(newMode);
    setLoading(true);
    if (newMode) await fetchRecommendedPolicies(0);
    else await fetchGeneralPolicies(0, filters);
    setLoading(false);
    scrollToTop();
  };

  const handleFilterChange = async (newFilters: FilterValues) => {
    if (isCustomMode) return;
    setFilters(newFilters);
    setLoading(true);
    await fetchGeneralPolicies(0, newFilters);
    setLoading(false);
    scrollToTop();
  };

  const handlePageChange = async (page: number) => {
    if (page < 0 || page >= totalPages || loading) return;
    setLoading(true);
    if (isCustomMode) await fetchRecommendedPolicies(page);
    else await fetchGeneralPolicies(page, filters);
    setLoading(false);
    scrollToTop();
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);
    if (endPage - startPage < maxVisiblePages - 1) startPage = Math.max(0, endPage - maxVisiblePages + 1);
    for (let i = startPage; i <= endPage; i++) pages.push(i);
    return pages;
  };

  if (!isCacheLoaded && loading && displayedPolicies.length === 0) {
    return (
      <div className="bg-[#F9F5F0] h-screen flex items-center justify-center max-w-[450px] mx-auto">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-[#A3C68C]/20 border-t-[#A3C68C] rounded-full animate-spin" />
          <p className="text-xs text-[#8B7E74] font-black tracking-widest uppercase">Finding Benefits</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F9F5F0] min-h-screen font-nanum flex flex-col w-full max-w-[450px] mx-auto relative pb-10">
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      <header className="bg-white/50 backdrop-blur-md z-20 shrink-0 border-b border-[#EADFC8]/30 sticky top-0">
        <div className="flex items-center justify-between h-[60px] px-6 relative">
          <div className="w-10" />
          <img src="/Logo_groo.png" alt="Groo" className="h-7 absolute left-1/2 -translate-x-1/2 opacity-80" />
          <div className="w-10" />
        </div>

        <div className="px-6 py-4 space-y-4">
          <div className="flex items-center justify-between bg-white/40 p-3 rounded-2xl border border-white/50 backdrop-blur-sm shadow-sm">
            <span className="text-[15px] font-black text-[#5D564E] tracking-tight ml-1">내 맞춤 정책 보기</span>
            <CustomToggle isOn={isCustomMode} onToggle={handleToggleCustomMode} disabled={!user || children.length === 0} />
          </div>

          {!isCustomMode ? <PolicyFilter onFilterChange={handleFilterChange} /> : (
            children.length > 0 && (
              <div className="bg-[#E6F5EB]/60 border border-white p-4 rounded-3xl shadow-sm animate-in zoom-in-95 duration-300">
                <div className="text-[13px] text-[#5D564E] font-bold leading-relaxed flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#A3C68C] shrink-0" />
                  <span className="block">
                    <strong>우리 자녀</strong>와 <br />
                    <strong>{user?.region}</strong> 지역에 맞는 정책이에요!
                  </span>
                </div>
              </div>
            )
          )}
        </div>
      </header>

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-6 py-6 relative min-h-[400px]">
        {loading && (
          <div className="absolute inset-0 z-30 bg-[#F9F5F0]/40 backdrop-blur-[1px] flex justify-center pt-20">
            <div className="w-10 h-10 border-4 border-[#A3C68C]/20 border-t-[#A3C68C] rounded-full animate-spin shadow-sm" />
          </div>
        )}

        {displayedPolicies.length === 0 && !loading ? (
          <div className="text-center py-24 flex flex-col items-center">
            <div className="w-20 h-20 bg-white rounded-[32px] flex items-center justify-center text-[#EADFC8] shadow-sm border border-white mb-6">
              <Search size={32} strokeWidth={1.5} />
            </div>
            <p className="text-[#5D564E] font-black opacity-40">찾으시는 정책이 없어요</p>
          </div>
        ) : (
          <div className={`space-y-4 transition-all duration-300 ${loading ? 'opacity-30 scale-[0.98]' : 'opacity-100 scale-100'}`}>
            {displayedPolicies.map((policy, index) => (
              <div key={policy.policyId} className="animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-backwards" style={{ animationDelay: `${(index % 10) * 30}ms` }}>
                <PolicyCard policy={policy} onClick={() => navigate(`/policy/${policy.policyId}`)} />
              </div>
            ))}

            {(totalPages > 1 || currentPage > 0) && (
              <div className="flex justify-center items-center gap-2 mt-12 mb-10 pb-20">
                <button 
                  onClick={() => handlePageChange(currentPage - 1)} 
                  disabled={currentPage === 0 || loading} 
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-white text-[#8B7E74] shadow-sm border border-gray-100 disabled:opacity-30 active:scale-90 transition-all"
                >
                  ←
                </button>
                
                {getPageNumbers().map((pageNum) => (
                  <button 
                    key={pageNum} 
                    onClick={() => handlePageChange(pageNum)} 
                    disabled={loading} 
                    className={`w-10 h-10 rounded-full text-sm font-black transition-all ${
                      currentPage === pageNum 
                        ? "bg-[#A3C68C] text-white shadow-lg shadow-[#A3C68C]/20 scale-110" 
                        : "bg-white text-[#8B7E74] hover:text-[#A3C68C] shadow-sm"
                    }`}
                  >
                    {pageNum + 1}
                  </button>
                ))}
                
                <button 
                  onClick={() => handlePageChange(currentPage + 1)} 
                  disabled={currentPage >= totalPages - 1 || loading} 
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-white text-[#8B7E74] shadow-sm border border-gray-100 disabled:opacity-30 active:scale-90 transition-all"
                >
                  →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PolicyPage;
