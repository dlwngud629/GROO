import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ExternalLink, Calendar, Users, Info, Heart } from "lucide-react";
import { policyApi } from "../../../shared/api/policy";
import type { Policy } from "../../../shared/api/policy";

const PolicyDetailPage = () => {
  const { policyId } = useParams<{ policyId: string }>();
  const navigate = useNavigate();
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/policy", { replace: true });
  };

  const getCategoryStyle = (category: string) => {
    const firstCat = category.split(",")[0].trim();
    const styleMap: Record<string, string> = {
      영유아: "bg-[#E6F5EB] text-[#A3C68C]",
      아동: "bg-blue-50 text-blue-400",
      청소년: "bg-purple-50 text-purple-400",
      청년: "bg-green-50 text-green-400",
      임신: "bg-[#FFF0E3] text-[#F4A261]",
      출산: "bg-orange-50 text-orange-400",
    };
    return styleMap[firstCat] || "bg-gray-50 text-gray-400";
  };

  useEffect(() => {
    const fetchPolicy = async () => {
      if (!policyId) return;
      try {
        setLoading(true);
        const response = await policyApi.getPolicyDetail(Number(policyId));
        setPolicy(response.data);
      } catch (err) {
        setError("정책 정보를 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };
    fetchPolicy();
  }, [policyId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9F5F0] flex items-center justify-center max-w-[450px] mx-auto">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-[#A3C68C]/20 border-t-[#A3C68C] rounded-full animate-spin" />
          <p className="text-xs text-[#8B7E74] font-black tracking-widest">정책 정보를 불러오는 중</p>
        </div>
      </div>
    );
  }

  if (error || !policy) {
    return (
      <div className="min-h-screen bg-[#F9F5F0] flex items-center justify-center p-6 max-w-[450px] mx-auto">
        <div className="bg-white rounded-[40px] p-10 shadow-sm border border-white flex flex-col items-center text-center">
          <Info size={48} className="text-red-200 mb-4" />
          <p className="text-[#5D564E] font-black mb-6">{error || "정책을 찾을 수 없습니다."}</p>
          <button onClick={() => navigate("/policy")} className="px-8 py-3 bg-[#A3C68C] text-white rounded-full font-black text-sm shadow-lg shadow-[#A3C68C]/20 active:scale-95 transition-all">목록으로 돌아가기</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9F5F0] font-nanum max-w-[450px] mx-auto flex flex-col relative pb-10">
      {/* 헤더 */}
      <header className="p-5 bg-white/50 backdrop-blur-md h-[60px] flex items-center shrink-0 border-b border-[#EADFC8]/30 sticky top-0 z-50 relative">
        <button
          type="button"
          onClick={handleBack}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors active:scale-90 z-10"
          aria-label="뒤로가기"
        >
          <ArrowLeft size={24} className="text-[#5D564E]" strokeWidth={2.5} />
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg opacity-90 pointer-events-none groo-header-title">
          정책 상세
        </h1>
        <div className="w-10 h-10" aria-hidden />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* 메인 정보 카드 */}
        <section className="bg-white rounded-[40px] p-8 shadow-sm border border-white mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-12 w-8 h-1.5 bg-[#A3C68C]/10 rounded-full" />
          
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${getCategoryStyle(policy.category)}`}>
              {policy.category.split(",")[0]}
            </span>
            {policy.regionName && (
              <span className="px-2.5 py-0.5 rounded-full bg-white text-[#8B7E74] text-[10px] font-black uppercase tracking-wider border border-[#EADFC8]/50">
                {policy.regionName}
              </span>
            )}
          </div>

          <h2 className="text-2xl font-black text-[#5D564E] leading-tight mb-8">
            {policy.title}
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#FDFCFB] p-4 rounded-3xl border border-[#EADFC8]/30">
              <div className="flex items-center gap-2 mb-1.5 opacity-60">
                <Users size={14} className="text-[#A3C68C]" strokeWidth={3} />
                <span className="text-[10px] font-black text-[#8B7E74] tracking-widest">연령</span>
              </div>
              <p className="text-[13px] font-black text-[#5D564E]">
                {policy.minAge}세 ~ {policy.maxAge === 150 ? "제한없음" : `${policy.maxAge}세`}
              </p>
            </div>
            <div className="bg-[#FDFCFB] p-4 rounded-3xl border border-[#EADFC8]/30">
              <div className="flex items-center gap-2 mb-1.5 opacity-60">
                <Calendar size={14} className="text-[#F4A261]" strokeWidth={3} />
                <span className="text-[10px] font-black text-[#8B7E74] tracking-widest">기간</span>
              </div>
              <p className="text-[13px] font-black text-[#5D564E]">
                {policy.endDate ? "상시 또는 마감일 확인" : "정보 없음"}
              </p>
            </div>
          </div>
        </section>

        {/* 정책 내용 카드 */}
        <section className="bg-white rounded-[32px] p-8 shadow-sm border border-white mb-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-xl bg-[#E6F5EB] flex items-center justify-center text-[#A3C68C]">
              <Info size={18} strokeWidth={3} />
            </div>
            <h3 className="text-base font-black text-[#5D564E]">정책 상세 내용</h3>
          </div>
          <p className="text-[15px] text-[#5D564E] leading-relaxed whitespace-pre-wrap font-medium">
            {policy.content}
          </p>
        </section>

        {/* 추가 정보 카드 */}
        <section className="bg-white rounded-[32px] p-8 shadow-sm border border-white mb-8">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-xl bg-[#FFF0E3] flex items-center justify-center text-[#F4A261]">
              <Heart size={18} fill="#F4A261" strokeWidth={0} />
            </div>
            <h3 className="text-base font-black text-[#5D564E]">기타 안내</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs py-1 border-b border-gray-50">
              <span className="font-bold text-[#8B7E74]">등록일</span>
              <span className="font-black text-[#5D564E]">{policy.createdAt ? new Date(policy.createdAt).toLocaleDateString("ko-KR") : "-"}</span>
            </div>
            <div className="flex justify-between items-center text-xs py-1 border-b border-gray-50">
              <span className="font-bold text-[#8B7E74]">정책 ID</span>
              <span className="font-black text-[#5D564E]">{policy.externalId}</span>
            </div>
          </div>
        </section>

        {/* 액션 버튼 */}
        <a
          href={policy.detailUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-3 w-full bg-[#5D564E] text-white py-5 rounded-[28px] font-black text-base shadow-xl shadow-[#5D564E]/20 hover:scale-[1.02] active:scale-95 transition-all group"
        >
          복지로에서 자세히 보기
          <ExternalLink size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
        </a>
      </div>
    </div>
  );
};

export default PolicyDetailPage;
