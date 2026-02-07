import { motion } from "framer-motion";
import { Smile, Activity, Heart, ChevronDown, Plus } from "lucide-react";
import Modal from "../../../shared/ui/Modal/Modal";
import { useParentMain } from "../../../features/main/model/useParentMain";
import { calculateAge, getCurrentDateInfo } from "../../../shared/lib/dateUtils";
import { RotatingEarth } from "./components/RotatingEarth";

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

  const { month, day, dayName } = getCurrentDateInfo();

  return (
    <>
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <div className="relative w-full h-[calc(100vh-80px)] bg-[#F9F5F0] text-slate-800 overflow-hidden font-nanum max-w-[450px] mx-auto box-border flex flex-col">
        {/* Unified Earth Background (No Sky) */}
        <RotatingEarth />

        {/* Content Layer */}
        <div className="relative z-10 flex flex-col h-full overflow-hidden">
          {/* Header Area - Standardized 60px Header */}
          <header className="h-[60px] bg-white/50 backdrop-blur-md border-b border-[#EADFC8]/30 sticky top-0 z-50 px-6 flex items-center justify-between shrink-0">
            {/* Top Left: Mode Button */}
            <div className="flex-1 flex justify-start">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/main/children");
                }}
                className="flex items-center gap-1.5 bg-white/80 backdrop-blur-md text-[#A3C68C] px-3 py-1.5 rounded-full text-[10px] font-black border border-white shadow-sm hover:bg-white transition-all active:scale-95"
              >
                 <Smile size={12} strokeWidth={3} />
                 아이모드로
              </button>
            </div>
            
            {/* Center Logo */}
            <div className="flex-1 flex justify-center">
              <img src="/Logo_groo.png" alt="Groo" className="h-7 opacity-90 object-contain" />
            </div>

            {/* Top Right: Point & Profile */}
            <div className="flex-1 flex justify-end">
              <div 
                className="flex items-center gap-2 bg-white/60 backdrop-blur-md pl-3 pr-1 py-1 rounded-full border border-white shadow-sm cursor-pointer active:scale-95 transition-transform"
                onClick={() => navigate("/profile")}
              >
                  <div className="flex flex-col items-end leading-none">
                      <span className="text-[8px] text-[#A3C68C] font-black tracking-tight mb-0.5 uppercase">Point</span>
                      <span className="text-xs font-black text-[#5D564E]">
                        {user?.mileage != null ? user.mileage.toLocaleString() : 0}
                      </span>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-white p-0.5 shadow-inner">
                      <img 
                        src={user?.profileImageUrl || "/default_profile.png"} 
                        alt="Profile" 
                        className="w-full h-full rounded-full object-cover" 
                      />
                  </div>
              </div>
            </div>
          </header>

          {/* Main Visual Area */}
          <main className="flex-1 flex flex-col items-center justify-center relative min-h-0 py-4">
            {/* Child Selection Dropdown */}
            <div className="mb-4 relative z-30 w-full flex justify-center px-6">
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 bg-white/60 backdrop-blur-md rounded-full px-5 py-2 border border-white shadow-sm active:scale-95 transition-all"
              >
                <span className="text-base font-black text-[#5D564E] tracking-tight">
                  {selectedChild ? selectedChild.nickname : "아이 선택"}
                </span>
                {selectedChild && <span className="text-xs text-[#A3C68C] font-bold">{calculateAge(selectedChild.birthDate)}세</span>}
                <ChevronDown size={16} className={`text-[#8B7E74] transition-transform ${isDropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {isDropdownOpen && (
                <div className="absolute top-[115%] bg-white/95 backdrop-blur-lg rounded-[32px] shadow-[0_10px_40px_rgba(93,86,78,0.1)] overflow-hidden z-[100] border border-white/50 min-w-[180px] p-2 animate-in zoom-in-95 fade-in slide-in-from-top-2 duration-200 origin-top">
                  {children.map((child) => (
                    <button
                      key={child.childId}
                      onClick={() => handleChildSelect(child)}
                      className={`w-full px-5 py-3.5 rounded-2xl transition-all flex items-center justify-between group ${
                        selectedChild?.childId === child.childId
                          ? "bg-[#A3C68C] text-white shadow-md"
                          : "hover:bg-[#F9F5F0] text-[#5D564E]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-1.5 h-1.5 rounded-full ${selectedChild?.childId === child.childId ? "bg-white" : "bg-[#A3C68C]/30 group-hover:bg-[#A3C68C]"}`} />
                        <span className="font-black text-sm tracking-tight">{child.nickname}</span>
                      </div>
                      <span className={`text-[10px] font-bold ${selectedChild?.childId === child.childId ? "text-white/70" : "text-[#8B7E74]"}`}>
                        {calculateAge(child.birthDate)}세
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Floating Photo - Polaroid/Sticker Mix */}
            <motion.div 
              className="relative mb-4"
              animate={{ y: [0, -12, 0], rotate: [0, 1, 0, -1, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="absolute inset-0 bg-[#A3C68C]/10 rounded-full blur-3xl scale-150" />
              
              <label 
                htmlFor="child-photo-upload" 
                className="relative block w-48 h-48 sm:w-56 sm:h-56 rounded-full border-[8px] border-white shadow-xl overflow-hidden bg-[#FDFCFB] cursor-pointer group"
                style={{ maskImage: '-webkit-radial-gradient(white, black)' }}
              >
                {uploadedImage || selectedChild?.profileImageUrl ? (
                  <img
                    src={(uploadedImage || selectedChild?.profileImageUrl) ?? undefined}
                    alt="Child"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 rounded-full"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#FDFCFB] rounded-full">
                    <Plus size={32} className="text-[#EADFC8]" />
                    <span className="text-[10px] text-[#EADFC8] font-black uppercase tracking-widest">Add Photo</span>
                  </div>
                )}
              </label>
              <input id="child-photo-upload" type="file" accept="image/*" className="hidden" onChange={handlePhotoSelect} />
            </motion.div>

            {/* Date Badge */}
            <div className="mt-2 flex flex-col items-center bg-white/40 px-4 py-1.5 rounded-full border border-white/50 backdrop-blur-sm shadow-sm">
              <span className="text-[13px] font-black text-[#5D564E] tracking-tight">{month}월 {day}일 {dayName}요일</span>
            </div>
          </main>

          {/* Action Cards - Cute Tree Style */}
          <div className="px-8 pb-10 grid grid-cols-2 gap-5 shrink-0">
            <button 
              onClick={() => selectedChild ? navigate("/report/child", { state: { childId: selectedChild.childId } }) : showAlert("자녀를 선택해주세요.")}
              className="bg-white/80 backdrop-blur-md rounded-[40px] rounded-bl-xl p-5 text-left shadow-[0_10px_30px_rgba(163,198,140,0.2)] hover:scale-[1.05] active:scale-95 transition-all group relative border border-white"
            >
              <div className="absolute bottom-0 left-8 w-4 h-1 bg-[#8B7E74]/20 rounded-full"></div>
              <div className="w-10 h-10 rounded-2xl bg-[#E6F5EB] flex items-center justify-center mb-3 text-[#A3C68C] shadow-sm group-hover:rotate-6 transition-transform">
                <Activity size={20} />
              </div>
              <div className="text-[10px] text-[#A3C68C] font-black uppercase tracking-[0.1em] mb-1">Our Child</div>
              <div className="text-[16px] font-black text-[#5D564E] leading-tight">아기 리포트</div>
            </button>

            <button 
              onClick={() => navigate("/report/parent")}
              className="bg-white/80 backdrop-blur-md rounded-[40px] rounded-br-xl p-5 text-left shadow-[0_10px_30px_rgba(244,162,97,0.15)] hover:scale-[1.05] active:scale-95 transition-all group relative border border-white"
            >
              <div className="absolute bottom-0 right-8 w-4 h-1 bg-[#8B7E74]/20 rounded-full"></div>
              <div className="w-10 h-10 rounded-2xl bg-[#FFF0E3] flex items-center justify-center mb-3 text-[#F4A261] shadow-sm group-hover:-rotate-6 transition-transform">
                <Heart size={20} fill="#F4A261" strokeWidth={0} />
              </div>
              <div className="text-[10px] text-[#F4A261] font-black uppercase tracking-[0.1em] mb-1">For Parent</div>
              <div className="text-[16px] font-black text-[#5D564E] leading-tight">부모 리포트</div>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ParentMainPage;
