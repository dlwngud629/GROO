import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronLeft } from "lucide-react";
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
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const { allPolicies: cachedPolicies, isLoaded: isCacheLoaded, setPolicies: setCachedPolicies } = usePolicyStore();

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
      if (page === 0 && !activeFilters.region && !activeFilters.category) setCachedPolicies(pageContent);
    } catch (e) { console.error(e); }
  }, [setCachedPolicies]);

  const fetchRecommendedPolicies = useCallback(async (page: number) => {
    try {
      const response = await policyApi.getRecommendedPolicies({ page, size: ITEMS_PER_PAGE });
      const pageContent = response.data.content || [];
      setDisplayedPolicies(pageContent);
      setCurrentPage(response.data.number ?? page);
      setTotalPages(Math.max(1, response.data.totalPages || 1));
    } catch (e) { console.error(e); }
  }, []);

  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;
    if (isCacheLoaded && cachedPolicies.length > 0) setDisplayedPolicies(cachedPolicies);
    setLoading(true);
    fetchGeneralPolicies(0, { region: "", category: "" }).finally(() => setLoading(false));
    childApi.getChildren().then(res => setChildren(res.data)).catch(() => {});
  }, [cachedPolicies, fetchGeneralPolicies, isCacheLoaded]);

  const handleToggleCustomMode = async () => {
    if (!user || children.length === 0) { showAlert(children.length === 0 ? "자녀 정보를 먼저 등록해주세요." : "로그인이 필요합니다."); return; }
    const newMode = !isCustomMode;
    setIsCustomMode(newMode);
    setLoading(true);
    if (newMode) await fetchRecommendedPolicies(0);
    else await fetchGeneralPolicies(0, filters);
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
      <div className={`min-h-[100dvh] flex items-center justify-center max-w-[450px] mx-auto ${isNightMode ? "bg-transparent" : "bg-[#F9F5F0]"}`}>
        <div className="flex flex-col items-center gap-4">
          <div className={`w-10 h-10 border-4 rounded-full animate-spin ${isNightMode ? "border-white/10 border-t-white" : "border-[#A3C68C]/20 border-t-[#A3C68C]"}`} />
          <p className={`text-xs font-black tracking-widest uppercase ${isNightMode ? "text-white/40" : "text-[#8B7E74]"}`}>Finding Benefits</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-[100dvh] font-nanum flex flex-col w-full max-w-[450px] mx-auto relative pb-20 transition-colors duration-700 ${isNightMode ? "bg-transparent text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      <header 
        className={`backdrop-blur-md z-20 shrink-0 border-b sticky top-0 transition-colors duration-500 ${isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/50 border-[#EADFC8]/30"}`}
        style={{ 
          height: "calc(60px + var(--safe-area-top))",
          paddingTop: "var(--safe-area-top)"
        }}
      >
        <div className="flex items-center justify-between h-[60px] px-6 relative">
          <div className="flex-1 flex justify-start">
            <button onClick={() => navigate("/main/parent")} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border transition-all active:scale-95 ${isNightMode ? "bg-white/10 text-white border-white/20 hover:bg-white/20" : "bg-white/80 text-[#A3C68C] border-white shadow-sm hover:bg-white"}`}><ChevronLeft size={12} strokeWidth={3} />메인으로</button>
          </div>
          <img src="/Logo_groo.png" alt="Groo" className="h-7 absolute left-1/2 -translate-x-1/2 opacity-90 object-contain" />
          <div className="flex-1" />
        </div>

        <div className="px-6 py-4 space-y-4">
          <div className={`flex items-center justify-between p-3.5 rounded-2xl border backdrop-blur-sm transition-all ${isNightMode ? "bg-white/5 border-white/10" : "bg-white/40 border-white/50 shadow-sm"}`}>
            <span className={`text-[15px] font-black tracking-tight ml-1 ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>내 맞춤 정책 보기</span>
            <CustomToggle isOn={isCustomMode} onToggle={handleToggleCustomMode} disabled={!user || children.length === 0} />
          </div>
          {!isCustomMode ? <PolicyFilter onFilterChange={(f) => { setFilters(f); setLoading(true); fetchGeneralPolicies(0, f).finally(() => setLoading(false)); scrollToTop(); }} /> : (
            children.length > 0 && (
              <div className={`p-4 rounded-3xl border animate-in zoom-in-95 duration-300 transition-all ${isNightMode ? "bg-white/5 border-white/10" : "bg-[#E6F5EB]/60 border-[#E6F5EB]"}`}>
                <div className={`text-[13px] font-bold leading-relaxed flex items-center gap-2 ${isNightMode ? "text-white/80" : "text-[#5D564E]"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isNightMode ? "bg-white shadow-[0_0_8px_white]" : "bg-[#A3C68C]"}`} />
                  <span><strong>우리 자녀</strong>와 <strong>{user?.region}</strong> 지역에 맞는 정책이에요!</span>
                </div>
              </div>
            )
          )}
        </div>
      </header>

      <div ref={scrollContainerRef} className="flex-1 px-6 py-6 relative">
        {loading && (
          <div className="absolute inset-0 z-30 flex justify-center pt-20 backdrop-blur-[1px]"><div className={`w-10 h-10 border-4 rounded-full animate-spin ${isNightMode ? "border-white/10 border-t-white" : "border-[#A3C68C]/20 border-t-[#A3C68C]"}`} /></div>
        )}
        {displayedPolicies.length === 0 && !loading ? (
          <div className="text-center py-24 flex flex-col items-center opacity-20"><div className="w-20 h-20 rounded-[32px] flex items-center justify-center border mb-6"><Search size={32} /></div><p className="font-black">찾으시는 정책이 없어요</p></div>
        ) : (
          <div className={`space-y-4 transition-all duration-300 ${loading ? 'opacity-30' : 'opacity-100'}`}>
            {displayedPolicies.map((p, i) => (
              <div key={p.policyId} className="animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-backwards" style={{ animationDelay: `${(i % 10) * 30}ms` }}><PolicyCard policy={p} onClick={() => navigate(`/policy/${p.policyId}`)} /></div>
            ))}
            {(totalPages > 1) && (
              <div className="flex justify-center items-center gap-2 mt-12 mb-10 pb-10">
                <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 0 || loading} className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${isNightMode ? "bg-white/5 border-white/10" : "bg-white border-white shadow-sm"}`}>←</button>
                {getPageNumbers().map((pn) => (
                  <button key={pn} onClick={() => handlePageChange(pn)} disabled={loading} className={`w-10 h-10 rounded-full text-sm font-black transition-all ${currentPage === pn ? (isNightMode ? "bg-white text-[#0F172A] scale-110" : "bg-[#A3C68C] text-white scale-110 shadow-md") : (isNightMode ? "bg-white/5 text-white/40" : "bg-white text-[#8B7E74] shadow-sm")}`}>{pn + 1}</button>
                ))}
                <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage >= totalPages - 1 || loading} className={`w-10 h-10 rounded-full flex items-center justify-center border transition-all ${isNightMode ? "bg-white/5 border-white/10" : "bg-white border-white shadow-sm"}`}>→</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PolicyPage;
