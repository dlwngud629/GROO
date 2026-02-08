import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ExternalLink, Calendar, Users, Info, Heart } from "lucide-react";
import { policyApi } from "../../../shared/api/policy";
import type { Policy } from "../../../shared/api/policy";
import { useAuthStore } from "../../../entities/user/model/store";
import Modal from "../../../shared/ui/Modal/Modal";

const PolicyDetailPage = () => {
  const { policyId } = useParams<{ policyId: string }>();
  const navigate = useNavigate();
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const handleBack = () => navigate(-1);

  const getCategoryStyle = (category: string) => {
    const firstCat = category.split(",")[0].trim();
    const styleMap: Record<string, { day: string; night: string }> = {
      영유아: { day: "bg-[#E6F5EB] text-[#A3C68C]", night: "bg-white/10 text-white" },
      아동: { day: "bg-blue-50 text-blue-400", night: "bg-white/10 text-white" },
      임신: { day: "bg-[#FFF0E3] text-[#F4A261]", night: "bg-white/10 text-white" },
      출산: { day: "bg-orange-50 text-orange-400", night: "bg-white/10 text-white" },
    };
    return isNightMode ? (styleMap[firstCat]?.night || "bg-white/5 text-white/60") : (styleMap[firstCat]?.day || "bg-gray-50 text-gray-400");
  };

  useEffect(() => {
    const fetchPolicy = async () => {
      if (!policyId) return;
      try {
        setLoading(true);
        const response = await policyApi.getPolicyDetail(Number(policyId));
        setPolicy(response.data);
      } catch (err) { setError("정책 정보를 불러오지 못했습니다."); } finally { setLoading(false); }
    };
    fetchPolicy();
  }, [policyId]);

  if (loading) return (
    <div className={`min-h-[100dvh] flex items-center justify-center max-w-[450px] mx-auto ${isNightMode ? "bg-transparent text-white/40" : "bg-[#F9F5F0] text-gray-400"}`}>
      <p className="font-bold animate-pulse">정보 불러오는 중...</p>
    </div>
  );

  if (error || !policy) return (
    <div className={`min-h-[100dvh] flex items-center justify-center p-6 max-w-[450px] mx-auto ${isNightMode ? "bg-transparent" : "bg-[#F9F5F0]"}`}>
      <div className={`rounded-[32px] p-8 border text-center ${isNightMode ? "bg-white/5 border-white/10" : "bg-white border-white shadow-sm"}`}>
        <p className="font-black mb-6">{error || "정책을 찾을 수 없습니다."}</p>
        <button onClick={() => navigate("/policy")} className="px-6 py-2 bg-[#A3C68C] text-white rounded-full font-bold">목록으로</button>
      </div>
    </div>
  );

  return (
    <div className={`min-h-[100dvh] font-nanum max-w-[450px] mx-auto flex flex-col relative pb-20 transition-colors duration-700 ${isNightMode ? "bg-transparent text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      <header 
        className={`backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-6 border-b transition-colors duration-500 ${isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/50 border-[#EADFC8]/30"}`}
        style={{ 
          height: "calc(60px + var(--safe-area-top))",
          paddingTop: "var(--safe-area-top)"
        }}
      >
        <button onClick={handleBack} className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-95 ${isNightMode ? "bg-white/10 text-white border border-white/20" : "bg-white/80 text-[#5D564E] border border-white shadow-sm"}`}>
          <ArrowLeft size={22} strokeWidth={3} />
        </button>
        <span className="groo-header-title text-lg">정책 상세</span>
        <div className="w-10" />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 animate-in slide-in-from-bottom-4 duration-500">
        <section className={`rounded-[32px] p-8 border transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-white shadow-sm"}`}>
          <div className="flex flex-wrap gap-2 mb-6">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${getCategoryStyle(policy.category)}`}>{policy.category.split(",")[0]}</span>
            {policy.regionName && <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${isNightMode ? "bg-white/5 text-white/40 border-white/10" : "bg-white text-gray-400 border-gray-100"}`}>{policy.regionName}</span>}
          </div>
          <h2 className="text-2xl font-black leading-tight mb-8">{policy.title}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className={`p-4 rounded-2xl border ${isNightMode ? "bg-white/5 border-white/5" : "bg-gray-50 border-transparent"}`}>
              <div className="flex items-center gap-2 mb-1 opacity-40"><Users size={14} /><span className="text-[10px] font-black">대상 연령</span></div>
              <p className="text-[13px] font-black">{policy.minAge}세 ~ {policy.maxAge === 150 ? "제한없음" : `${policy.maxAge}세`}</p>
            </div>
            <div className={`p-4 rounded-2xl border ${isNightMode ? "bg-white/5 border-white/5" : "bg-gray-50 border-transparent"}`}>
              <div className="flex items-center gap-2 mb-1 opacity-40"><Calendar size={14} /><span className="text-[10px] font-black">신청 기간</span></div>
              <p className="text-[13px] font-black">상시 또는 공고 확인</p>
            </div>
          </div>
        </section>

        <section className={`rounded-[32px] p-8 border transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-white shadow-sm"}`}>
          <div className="flex items-center gap-2 mb-6"><div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isNightMode ? "bg-white/10 text-white" : "bg-[#E6F5EB] text-[#A3C68C]"}`}><Info size={18} strokeWidth={3} /></div><h3 className="text-base font-black">상세 내용</h3></div>
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap font-medium opacity-80">{policy.content}</p>
        </section>

        <a href={policy.detailUrl} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-center gap-3 w-full text-white py-5 rounded-[28px] font-black text-base transition-all active:scale-95 ${isNightMode ? "bg-white/10 border border-white/10" : "bg-[#5D564E] shadow-lg"}`}>복지로에서 자세히 보기 <ExternalLink size={20} /></a>
      </div>
    </div>
  );
};

export default PolicyDetailPage;