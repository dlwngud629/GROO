import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Sparkles, MessageCircle } from "lucide-react";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
import { RotatingEarth } from "./components/RotatingEarth";
import treeBasic from "../../chat/assets/tree_basic.png";

const ChildrenMainPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useAuthStore();
  const [children, setChildren] = useState<ChildData[]>([]);
  const [selectedChild, setSelectedChild] = useState<ChildData | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const childRes = await childApi.getChildren();
        if (childRes.code === "SUCCESS") {
          setChildren(childRes.data);
          if (childRes.data.length > 0) {
            const selectedChildId = location.state?.selectedChildId;
            if (selectedChildId) {
              const child = childRes.data.find((c) => c.childId === selectedChildId);
              setSelectedChild(child || childRes.data[0]);
            } else {
              setSelectedChild(childRes.data[0]);
            }
          }
        }
        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          setUser(memberRes.data);
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
      }
    };
    fetchData();
  }, [setUser, location.state?.selectedChildId]);

  const today = new Date();
  const dateString = `${today.getMonth() + 1}월 ${today.getDate()}일`;

  return (
    <div className="relative w-full h-[calc(100vh-80px)] bg-[#F9F5F0] text-slate-800 overflow-hidden font-nanum max-w-[450px] mx-auto box-border flex flex-col">
      {/* Unified Earth Background */}
      <RotatingEarth />

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col h-full overflow-hidden">
        {/* Header - Standardized 60px Header */}
        <header className="h-[60px] bg-white/50 backdrop-blur-md border-b border-[#EADFC8]/30 sticky top-0 z-50 px-6 flex items-center justify-between shrink-0">
          <div className="flex-1 flex justify-start">
            <button 
              onClick={() => navigate("/main/parent")}
              className="flex items-center gap-1.5 bg-white/60 backdrop-blur-md text-[#A3C68C] px-3 py-1.5 rounded-full text-[10px] font-black border border-white shadow-sm hover:bg-white transition-all active:scale-95 pointer-events-auto"
            >
               <Users size={12} strokeWidth={3} />
               부모모드로
            </button>
          </div>
          
          <div className="flex-1 flex justify-center">
            <img src="/Logo_groo.png" alt="Groo" className="h-7 opacity-90 object-contain" />
          </div>

          <div className="flex-1 flex justify-end">
            <div className="flex items-center gap-2 bg-white/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/50 shadow-sm">
              <span className="text-xs font-black text-[#5D564E]">
                {user?.mileage != null ? user.mileage.toLocaleString() : 0} M
              </span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col items-center justify-center relative px-6 py-4 min-h-0">
          {/* Character and Floating Animation */}
          <div className="flex flex-col items-center mb-6">
            <div className="mb-2 flex flex-col items-center bg-white/40 px-4 py-1.5 rounded-full border border-white/50 backdrop-blur-sm shadow-sm">
              <span className="text-[13px] font-black text-[#5D564E] tracking-tight">{dateString}</span>
              <span className="text-[9px] font-bold text-[#A3C68C] uppercase tracking-widest -mt-0.5">Ssukssuki & {selectedChild?.nickname}</span>
            </div>

            <motion.div 
              className="relative mt-6"
              animate={{ y: [0, -15, 0], scale: [1, 1.03, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <div className="absolute inset-0 bg-white/30 rounded-full blur-3xl scale-150" />
              <img
                src={treeBasic}
                alt="Character"
                className="relative w-40 h-40 sm:w-48 sm:h-48 object-contain drop-shadow-2xl"
              />
            </motion.div>
          </div>

          {/* Action Buttons - Cute Tree Style for Kids */}
          <div className="w-full space-y-4 mb-8 max-w-[340px] shrink-0">
            <button
              className="w-full bg-white/80 backdrop-blur-md rounded-[40px] rounded-tl-xl p-5 flex items-center gap-5 shadow-lg shadow-black/5 hover:scale-[1.05] active:scale-95 transition-all border border-white group relative"
              onClick={() => navigate("/avatar")}
            >
              <div className="absolute top-0 right-10 w-4 h-1 bg-[#8B5E3C]/10 rounded-full"></div>
              <div className="w-12 h-12 rounded-[20px] bg-gradient-to-br from-[#FFD93D] to-[#FF923F] flex items-center justify-center text-white shadow-md group-hover:rotate-12 transition-transform">
                <Sparkles size={24} />
              </div>
              <div className="text-left">
                <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-0.5">Customize</div>
                <div className="text-[17px] font-black text-[#A3C68C]">쑥쑥이 꾸며주기</div>
              </div>
            </button>

            <button
              className="w-full bg-white/80 backdrop-blur-md rounded-[40px] rounded-tr-xl p-5 flex items-center gap-5 shadow-lg shadow-black/5 hover:scale-[1.05] active:scale-95 transition-all border border-white group relative"
              onClick={() => navigate("/chat/children")}
            >
              <div className="absolute top-0 left-10 w-4 h-1 bg-[#8B5E3C]/10 rounded-full"></div>
              <div className="w-12 h-12 rounded-[20px] bg-gradient-to-br from-[#A5D6A7] to-[#81C784] flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                <MessageCircle size={24} />
              </div>
              <div className="text-left">
                <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-0.5">Talk Together</div>
                <div className="text-[17px] font-black text-[#A3C68C]">쑥쑥이랑 대화하기</div>
              </div>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ChildrenMainPage;