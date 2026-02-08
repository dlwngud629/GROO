import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Sparkles, MessageCircle } from "lucide-react";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
import { RotatingEarth, OrbitingPlanet } from "./components/RotatingEarth";
import treeBasic from "../../chat/assets/tree_basic.png";
import Modal from "../../../shared/ui/Modal/Modal";

// ParentMainPage와 동일한 야간 별 배경 밀도
const STARS = Array.from({ length: 60 }).map((_, i) => ({
  top: `${Math.random() * 100}%`,
  left: `${Math.random() * 100}%`,
  size: Math.random() * 1.8 + 0.5,
  delay: Math.random() * 5,
  duration: Math.random() * 4 + 2,
}));

const ChildrenMainPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const [children, setChildren] = useState<ChildData[]>([]);
  const [selectedChild, setSelectedChild] = useState<ChildData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [targetPath, setTargetPath] = useState<string | null>(null);

  const showGuardModal = (message: string, path: string) => {
    setModalMessage(message);
    setTargetPath(path);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    if (targetPath) navigate(targetPath);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        let childRes = await childApi.getChildren();

        if (childRes.code === "SUCCESS" && childRes.data.length === 0) {
          await new Promise((resolve) => setTimeout(resolve, 250));
          const retryRes = await childApi.getChildren();
          if (retryRes.code === "SUCCESS") childRes = retryRes;
        }

        if (childRes.code === "SUCCESS") {
          setChildren(childRes.data);
          if (childRes.data.length === 0) {
            showGuardModal("등록된 아이가 없어요. 먼저 아이를 등록해주세요.", "/profile/children");
            return;
          }
          const selectedChildId = location.state?.selectedChildId;
          if (selectedChildId) {
            const child = childRes.data.find((c) => c.childId === selectedChildId);
            setSelectedChild(child || childRes.data[0]);
          } else {
            setSelectedChild(childRes.data[0]);
          }
        }
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") setUser(memberRes.data);
      } catch (error) {
        showGuardModal("아이 정보를 불러오지 못했어요. 다시 시도해주세요.", "/main/parent");
      }
    };
    fetchData();
  }, [setUser, location.state?.selectedChildId]);

  const today = new Date();
  const dateString = `${today.getMonth() + 1}월 ${today.getDate()}일`;

  return (
    <div
      className={`relative w-full h-[calc(100vh-80px)] overflow-hidden font-nanum max-w-[450px] mx-auto box-border flex flex-col ${
        isNightMode
          ? "bg-[#0F172A] text-white"
          : "bg-[#F9F5F0]/72 text-slate-800"
      }`}
      style={{ minHeight: "100dvh" }}
    >
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={handleModalClose} />
      {/* ParentMainPage와 동일한 배경 레이어 */}
      {isNightMode ? (
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A] via-[#1E293B] to-[#0F172A]" />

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

          {[
            { top: "10%", left: "-15%", delay: 3, duration: 4.5 },
            { top: "30%", left: "-20%", delay: 7, duration: 5.5 },
            { top: "5%", left: "20%", delay: 15, duration: 5.0 },
            { top: "20%", left: "-20%", delay: 10, duration: 5.0 },
            { top: "40%", left: "-30%", delay: 5, duration: 5.0 },
          ].map((s, i) => (
            <motion.div
              key={`shooting-${i}`}
              className="absolute pointer-events-none z-[2]"
              style={{ top: s.top, left: s.left, rotate: "30deg" }}
              animate={{
                x: ["0vw", "140vw"],
                y: ["0vh", "80vh"],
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

          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/5 rounded-full blur-[80px]" />
        </div>
      ) : (
        <RotatingEarth />
      )}

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col h-full flex-1">
        {/* Header - ParentMainPage와 동일 구조 */}
        <header
          className={`h-[60px] backdrop-blur-md sticky top-0 z-50 px-6 flex items-center justify-between shrink-0 transition-colors duration-500 ${
            isNightMode ? "bg-[#0F172A]/50 border-b border-white/10" : "bg-white/50 border-b border-[#EADFC8]/30"
          }`}
        >
          <div className="flex-1 flex justify-start">
            <button 
              onClick={() => navigate("/main/parent")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border transition-all active:scale-95 ${
                isNightMode
                  ? "bg-white/10 text-white border-white/20 hover:bg-white/20"
                  : "bg-white/80 text-[#A3C68C] border-white hover:bg-white shadow-sm"
              }`}
            >
              <Users size={12} strokeWidth={3} />
              부모모드로
            </button>
          </div>
          
          <div className="flex-1 flex justify-center">
            <img src="/Logo_groo.png" alt="Groo" className="h-7 opacity-90 object-contain" />
          </div>

          <div className="flex-1 flex justify-end">
            <div
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full border shadow-sm ${
                isNightMode ? "bg-white/5 border-white/10" : "bg-white/60 border-white"
              }`}
            >
              <span className={`text-[10px] font-black ${isNightMode ? "text-white/70" : "text-[#A3C68C]"}`}>마일리지</span>
              <span className={`text-xs font-black ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>
                {user?.mileage != null ? user.mileage.toLocaleString() : 0}
              </span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center justify-center relative px-6 py-4 min-h-0">
          {/* Character and Floating Animation */}
          <div className="flex flex-col items-center mt-4 mb-6">
            <div
              className={`relative mb-2 px-6 py-2.5 rounded-full border backdrop-blur-xl shadow-[0_10px_26px_rgba(22,16,10,0.16)] ${
                isNightMode
                  ? "bg-white/12 border-white/28"
                  : "bg-white/56 border-white/70"
              }`}
            >
              <span
                className={`groo-header-title text-[24px] font-black tracking-tight leading-tight ${
                  isNightMode ? "!text-white" : "!text-[#5D564E]"
                }`}
              >
                {selectedChild?.nickname ?? "우리 아이"}
              </span>
            </div>
            <p className={`mt-1 text-[11px] font-bold ${isNightMode ? "text-[#BFD0FF]" : "text-[#A3C68C]"}`}>
              {dateString}
            </p>
            <p className={`mt-0.5 text-[11px] font-bold ${isNightMode ? "text-[#C9D8FF]" : "text-[#8B7E74]"}`}>
              오늘도 즐거운 하루를 시작해요
            </p>

            <motion.div 
              className="relative mt-10"
              animate={{ y: [0, -15, 0], scale: [1, 1.03, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              {!isNightMode && (
                <div className="absolute top-1/2 left-1/2 w-0 h-0 flex items-center justify-center pointer-events-none">
                  <div className="absolute opacity-20"><OrbitingPlanet radius={110} size={22} color="#EADFC8" detailColor="#D6C4A0" duration={20} delay={0} /></div>
                  <div className="absolute opacity-20"><OrbitingPlanet radius={150} size={34} color="#E6DCC3" detailColor="#C8B996" duration={35} delay={2} /></div>
                  <div className="absolute opacity-20"><OrbitingPlanet radius={200} size={28} color="#F0E6D2" detailColor="#E0D4B8" duration={50} delay={5} /></div>
                </div>
              )}

              <div className={`absolute inset-0 rounded-full blur-3xl scale-150 ${isNightMode ? "bg-[#9EB4FF]/30" : "bg-white/30"}`} />
              <img
                src={treeBasic}
                alt="Character"
                className="relative w-40 h-40 sm:w-48 sm:h-48 object-contain drop-shadow-2xl"
              />
            </motion.div>
          </div>

          {/* Action Buttons Area - Floating Style */}
          <div className="w-full space-y-5 mb-10 pb-[100px] max-w-[340px] mt-auto shrink-0 relative z-10">
            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 340, damping: 24 }}
              className={`w-full backdrop-blur-md rounded-[26px] p-5 flex items-center gap-5 transition-all border group relative ${
                isNightMode
                  ? "bg-white/5 border-white/10 text-white"
                  : "bg-white/52 border-white/58 shadow-[0_12px_24px_rgba(116,98,80,0.16)] text-[#5D564E]"
              }`}
              onClick={() => navigate("/avatar")}
            >
              <div className={`absolute top-0 right-10 w-4 h-1 rounded-full ${isNightMode ? "bg-white/20" : "bg-white/60"}`}></div>
              <div
                className={`w-14 h-14 rounded-[20px] flex items-center justify-center shadow-sm transition-transform ${
                  isNightMode
                    ? "bg-white/10 text-white group-hover:rotate-6"
                    : "bg-[#E6F5EB]/85 text-[#7FA772] group-hover:rotate-12"
                }`}
              >
                <Sparkles size={28} />
              </div>
              <div className="text-left">
                <div className={`text-[10px] font-black uppercase tracking-widest mb-0.5 ${isNightMode ? "text-white/40" : "text-[#A3C68C]"}`}>꾸미기</div>
                <div className={`text-[18px] font-black leading-tight ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>쑥쑥이 꾸며주기</div>
                <div className={`text-[11px] font-bold mt-1 leading-tight ${isNightMode ? "text-white/30" : "text-[#8B7E74]"}`}>예쁜 아이템으로 쑥쑥이를 꾸며요</div>
              </div>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 340, damping: 24 }}
              className={`w-full backdrop-blur-md rounded-[26px] p-5 flex items-center gap-5 transition-all border group relative ${
                isNightMode
                  ? "bg-white/5 border-white/10 text-white"
                  : "bg-white/52 border-white/58 shadow-[0_12px_24px_rgba(116,98,80,0.16)] text-[#5D564E]"
              }`}
              onClick={() => navigate("/chat/children")}
            >
              <div className={`absolute top-0 left-10 w-4 h-1 rounded-full ${isNightMode ? "bg-white/20" : "bg-white/60"}`}></div>
              <div
                className={`w-14 h-14 rounded-[20px] flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform ${
                  isNightMode
                    ? "bg-white/10 text-white"
                    : "bg-[#FFF0E3]/85 text-[#DA9961]"
                }`}
              >
                <MessageCircle size={28} />
              </div>
              <div className="text-left">
                <div className={`text-[10px] font-black uppercase tracking-widest mb-0.5 ${isNightMode ? "text-white/40" : "text-[#F4A261]"}`}>대화</div>
                <div className={`text-[18px] font-black leading-tight ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>쑥쑥이랑 대화하기</div>
                <div className={`text-[11px] font-bold mt-1 leading-tight ${isNightMode ? "text-white/30" : "text-[#8B7E74]"}`}>쑥쑥이와 재밌는 이야기를 나눠요</div>
              </div>
            </motion.button>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ChildrenMainPage;
