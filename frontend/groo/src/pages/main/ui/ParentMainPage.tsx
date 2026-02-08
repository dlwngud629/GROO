import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Smile, Activity, Heart, ChevronDown, Plus, Moon, Sun } from "lucide-react";
import Modal from "../../../shared/ui/Modal/Modal";
import { useAuthStore } from "../../../entities/user/model/store";
import { useParentMain } from "../../../features/main/model/useParentMain";
import { calculateAge, getCurrentDateInfo } from "../../../shared/lib/dateUtils";
import { RotatingEarth } from "./components/RotatingEarth";

// Rich and immersive star field
const STARS = Array.from({ length: 60 }).map((_, i) => ({
  top: `${Math.random() * 100}%`,
  left: `${Math.random() * 100}%`,
  size: Math.random() * 1.8 + 0.5, // 다양한 별 크기
  delay: Math.random() * 5,
  duration: Math.random() * 4 + 2, // 다양한 반짝임 속도
}));

const ParentMainPage = () => {
  const {
    user,
    children,
    selectedChild,
    isDropdownOpen,
    setIsDropdownOpen,
    uploadedImage,
    isModalOpen,
    setIsModalOpen,
    modalMessage,
    handleChildSelect,
    handlePhotoSelect,
    showAlert,
    navigate,
  } = useParentMain();
  
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const setIsNightMode = useAuthStore((state) => state.setIsNightMode);

  const { month, day, dayName } = getCurrentDateInfo();

  const handleGoChildrenMode = () => {
    if (children.length === 0) {
      showAlert("등록된 아이가 없어요. 먼저 아이를 등록해주세요.");
      return;
    }
    if (!selectedChild) {
      showAlert("아이를 먼저 선택한 후 아이모드로 이동해주세요.");
      return;
    }
    navigate("/main/children", { state: { selectedChildId: selectedChild.childId } });
  };

  return (
    <>
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <div
        className={`relative w-full overflow-hidden font-nanum max-w-[450px] mx-auto box-border flex flex-col transition-colors duration-1000 ${
          isNightMode
            ? "bg-[#0F172A] text-white"
            : "bg-[#F9F5F0] text-slate-800"
        }`}
        style={{ minHeight: "100dvh" }}
      >
        {/* Background Layer */}
        {isNightMode ? (
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            {/* Deep Night Gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#0F172A]" />
            
            {/* Twinkling Stars */}
            {STARS.map((star, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full bg-white/80"
                style={{
                  top: star.top,
                  left: star.left,
                  width: star.size,
                  height: star.size,
                  boxShadow: `0 0 ${star.size * 2}px rgba(255, 255, 255, 0.8)`,
                }}
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: star.duration, repeat: Infinity, delay: star.delay }}
              />
            ))}

            {/* Multiple Elegant Shooting Stars (Head + Tail Style) */}
            {[
              { top: '10%', left: '-15%', delay: 3, duration: 4.5 },
              { top: '30%', left: '-20%', delay: 7, duration: 5.5 },
              { top: '5%', left: '20%', delay: 15, duration: 5.0 },
              { top: '20%', left: '-20%', delay: 10, duration: 5.0 },
              { top: '40%', left: '-30%', delay: 5, duration: 5.0 },
            ].map((s, i) => (
              <motion.div
                key={`shooting-${i}`}
                className="absolute pointer-events-none z-[2]"
                style={{ top: s.top, left: s.left, rotate: '30deg' }}
                animate={{
                  x: ['0vw', '140vw'],
                  y: ['0vh', '80vh'],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: s.duration,
                  repeat: Infinity,
                  repeatDelay: 2 + Math.random(),
                  delay: s.delay,
                  ease: "linear",
                }}
              >
                <div className="relative flex items-center">
                    <div className="w-[120px] h-[1.2px] bg-gradient-to-l from-white/40 to-transparent -ml-[1px]" />
                </div>
              </motion.div>
            ))}

            {/* Subtle Moon Glow behind photo area */}
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full blur-[80px]" />
          </div>
        ) : (
          <RotatingEarth />
        )}

        {/* Content Layer */}
        <div className="relative z-10 flex flex-col h-full flex-1">
          {/* Header Area */}
          <header
            className={`backdrop-blur-md sticky top-0 z-50 px-6 flex items-center justify-between shrink-0 transition-colors duration-500 ${
              isNightMode ? "bg-[#0F172A]/50 border-b border-white/10" : "bg-white/50 border-b border-[#EADFC8]/30"
            }`}
            style={{ 
              height: "calc(60px + var(--safe-area-top))",
              paddingTop: "var(--safe-area-top)"
            }}
          >
            <div className="flex-1 flex justify-start">
              <button 
                onClick={(e) => { e.stopPropagation(); handleGoChildrenMode(); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border transition-all active:scale-95 ${
                  isNightMode
                    ? "bg-white/10 text-white border-white/20 hover:bg-white/20"
                    : "bg-white/80 text-[#A3C68C] border-white hover:bg-white shadow-sm"
                }`}
              >
                 <Smile size={12} strokeWidth={3} />
                 아이모드로
              </button>
            </div>
            
            <div className="flex-1 flex justify-center">
              <img src="/Logo_groo.png" alt="Groo" className="h-7 opacity-90 object-contain" />
            </div>

            <div className="flex-1 flex justify-end">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsNightMode(!isNightMode)}
                  className={`w-8 h-8 rounded-full border flex items-center justify-center active:scale-95 transition-all ${
                    isNightMode
                      ? "bg-white/10 border-white/20 text-yellow-300 hover:bg-white/20"
                      : "bg-white/80 border-white text-[#7A6D61] hover:bg-white shadow-sm"
                  }`}
                >
                  {isNightMode ? <Sun size={14} /> : <Moon size={14} />}
                </button>
                <div 
                  className={`flex items-center gap-2 pl-3 pr-1 py-1 rounded-full border transition-all cursor-pointer active:scale-95 group ${
                    isNightMode ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-white/60 border-[#EADFC8]/40 shadow-sm hover:bg-white hover:border-[#EADFC8]/60"
                  }`}
                  onClick={() => navigate("/profile")}
                >
                    <div className="flex flex-col items-end leading-none pr-1.5 min-w-fit">
                      <div className="flex items-center gap-1 mb-0.5 whitespace-nowrap">
                        <span className={`text-[8px] font-black tracking-tighter ${isNightMode ? "text-white/40" : "text-[#A3C68C]"}`}>마이페이지</span>
                        <div className={`w-1 h-1 rounded-full ${isNightMode ? "bg-white/20" : "bg-[#A3C68C]/30"}`} />
                      </div>
                      <span className={`text-xs font-black whitespace-nowrap ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>
                          {user?.mileage != null ? user.mileage.toLocaleString() : 0} <span className="text-[9px] font-bold opacity-50">M</span>
                      </span>
                    </div>
                    <div className={`w-7 h-7 rounded-full p-0.5 overflow-hidden transition-all duration-500 group-hover:shadow-md ${isNightMode ? "bg-white/10 border border-white/10 shadow-inner" : "bg-white border border-[#EADFC8]/50 shadow-sm"}`}>
                        {user?.profileImageUrl ? (
                          <img src={user.profileImageUrl} alt="Profile" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          <div className={`w-full h-full rounded-full flex items-center justify-center ${isNightMode ? "bg-white/5" : "bg-[#F9F5F0]"}`}>
                            <Smile size={14} className={isNightMode ? "text-white/40" : "text-[#EADFC8]"} strokeWidth={3} />
                          </div>
                        )}
                    </div>
                  </div>
              </div>
            </div>
          </header>

          {/* Main Visual Area */}
          <main className="flex flex-col items-center justify-start relative pt-6 pb-2">
            <div className="mb-6 relative z-30 w-full flex justify-center px-6">
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`flex items-center gap-2 rounded-full px-6 py-2.5 border transition-all active:scale-95 ${
                  isNightMode 
                    ? "bg-white/10 border-white/20 text-white shadow-sm" 
                    : "bg-white/60 border-white text-[#5D564E] shadow-sm"
                }`}
              >
                <span className="text-base font-black tracking-tight">
                  {selectedChild ? selectedChild.nickname : "아이 선택"}
                </span>
                {selectedChild && <span className={`text-xs font-bold ${isNightMode ? "text-white/80" : "text-[#A3C68C]"}`}>{calculateAge(selectedChild.birthDate)}세</span>}
                <ChevronDown size={16} className={`transition-transform ${isNightMode ? "text-white/60" : "text-[#8B7E74]"} ${isDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {isDropdownOpen && (
                <div className={`absolute top-[120%] backdrop-blur-xl rounded-[32px] overflow-hidden z-[100] min-w-[200px] p-2 animate-in zoom-in-95 fade-in slide-in-from-top-2 duration-200 origin-top shadow-2xl ${
                  isNightMode ? "bg-[#1E293B]/95 border border-white/10" : "bg-white/95 border border-white/50"
                }`}>
                  {children.map((child) => (
                    <button
                      key={child.childId}
                      onClick={() => handleChildSelect(child)}
                      className={`w-full px-6 py-4.5 rounded-2xl transition-all flex items-center justify-between group ${
                        selectedChild?.childId === child.childId
                          ? isNightMode ? "bg-white/20 text-white" : "bg-[#A3C68C] text-white shadow-md"
                          : isNightMode ? "hover:bg-white/10 text-white/70" : "hover:bg-[#F9F5F0] text-[#5D564E]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-1.5 h-1.5 rounded-full ${selectedChild?.childId === child.childId ? "bg-white" : isNightMode ? "bg-white/40" : "bg-[#A3C68C]/30"}`} />
                        <span className="font-black text-[15px] tracking-tight">{child.nickname}</span>
                      </div>
                      <span className={`text-[11px] font-bold ${selectedChild?.childId === child.childId ? "text-white/70" : "text-white/30"}`}>
                        {calculateAge(child.birthDate)}세
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Photo Section - No circular orbits */}
            <motion.div 
              className="relative mb-2"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className={`absolute inset-0 rounded-full blur-[60px] scale-150 transition-all duration-1000 ${
                isNightMode ? "bg-white/10 shadow-[0_0_80px_rgba(255,255,255,0.15)]" : "bg-[#A3C68C]/10"
              }`} />
              
              <label 
                htmlFor="child-photo-upload" 
                className={`relative block w-44 h-44 sm:w-52 sm:h-52 rounded-full border-[8px] shadow-2xl overflow-hidden cursor-pointer group transition-all duration-700 ${
                  isNightMode ? "bg-[#1E293B] border-white/10" : "bg-[#FDFCFB] border-white"
                }`}
                style={{ maskImage: '-webkit-radial-gradient(white, black)' }}
              >
                {uploadedImage || selectedChild?.profileImageUrl ? (
                  <img src={(uploadedImage || selectedChild?.profileImageUrl) ?? undefined} alt="Child" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 rounded-full" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-transparent rounded-full">
                    <Plus size={32} className={isNightMode ? "text-white/20" : "text-[#EADFC8]"} />
                    <span className={`text-[10px] font-black uppercase tracking-widest ${isNightMode ? "text-white/20" : "text-[#EADFC8]"}`}>Add Photo</span>
                  </div>
                )}
              </label>
              <input id="child-photo-upload" type="file" accept="image/*" className="hidden" onChange={handlePhotoSelect} />
            </motion.div>

            <div className={`mt-1 flex flex-col items-center px-4 py-1.5 rounded-full border transition-all ${
              isNightMode ? "bg-white/5 border-white/10 backdrop-blur-sm" : "bg-white/40 border-white/50 backdrop-blur-sm shadow-sm"
            }`}>
              <span className={`text-[13px] font-black tracking-tight ${isNightMode ? "text-white/80" : "text-[#5D564E]"}`}>{month}월 {day}일 {dayName}요일</span>
            </div>
          </main>

          {/* Action Cards Area */}
          <div className="px-8 mt-2 mb-8 shrink-0 relative z-10">
            <div className="grid grid-cols-2 gap-5">
              <button 
                onClick={() => selectedChild ? navigate("/report/child", { state: { childId: selectedChild.childId } }) : showAlert("자녀를 선택해주세요.")}
                className={`backdrop-blur-md rounded-[26px] p-4 text-left transition-all active:scale-95 group relative border ${
                  isNightMode
                    ? "bg-white/5 border-white/10 text-white"
                    : "bg-white/88 border-[#E4EFE7] shadow-[0_12px_24px_rgba(163,198,140,0.18)] text-[#5D564E]"
                }`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-3 shadow-sm group-hover:rotate-6 transition-transform ${
                  isNightMode ? "bg-white/10 text-white" : "bg-[#E6F5EB] text-[#A3C68C]"
                }`}>
                  <Activity size={20} />
                </div>
                <div className={`text-[10px] font-black tracking-tight mb-1 ${isNightMode ? "text-white/40" : "text-[#A3C68C]"}`}>아이 성장</div>
                <div className="text-[16px] font-black leading-tight">아기 리포트</div>
                <div className={`text-[11px] font-bold mt-1.5 leading-tight ${isNightMode ? "text-white/30" : "text-[#8B7E74]"}`}>오늘의 변화와 활동</div>
              </button>

              <button 
                onClick={() => navigate("/report/parent")}
                className={`backdrop-blur-md rounded-[26px] p-4 text-left transition-all active:scale-95 group relative border ${
                  isNightMode
                    ? "bg-white/5 border-white/10 text-white"
                    : "bg-white/88 border-[#F2E5D7] shadow-[0_12px_24px_rgba(199,133,74,0.16)] text-[#5D564E]"
                }`}
              >
                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-3 shadow-sm group-hover:-rotate-6 transition-transform ${
                  isNightMode ? "bg-white/10 text-white" : "bg-[#FFF0E3] text-[#F4A261]"
                }`}>
                  <Heart size={20} fill={isNightMode ? "none" : "#F4A261"} strokeWidth={isNightMode ? 2 : 0} />
                </div>
                <div className={`text-[10px] font-black tracking-tight mb-1 ${isNightMode ? "text-white/40" : "text-[#F4A261]"}`}>부모 기록</div>
                <div className="text-[16px] font-black leading-tight">부모 리포트</div>
                <div className={`text-[11px] font-bold mt-1.5 leading-tight ${isNightMode ? "text-white/30" : "text-[#8B7E74]"}`}>양육 리듬과 감정 흐름</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ParentMainPage;