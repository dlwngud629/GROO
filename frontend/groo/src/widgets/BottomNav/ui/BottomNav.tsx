import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Calendar, Wallet, Home, Mic, Users } from "lucide-react";
import { useAuthStore } from "../../../entities/user/model/store";

interface NavItemProps {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  label: string;
  path: string;
  isActive: boolean;
  isNightMode: boolean;
  navigate: (path: string) => void;
}

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isNightMode = useAuthStore((state) => state.isNightMode);

  const isActive = (path: string) => {
    if (path === "/boards") return location.pathname.startsWith("/boards");
    if (path === "/policy") return location.pathname.startsWith("/policy");
    if (path === "/calendar") return location.pathname.startsWith("/calendar");
    if (path === "/chat/parent") return location.pathname.startsWith("/chat/parent");
    return location.pathname === path;
  };

  return (
    <div
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[450px] flex justify-around items-end z-[1000]"
      style={{
        height: "calc(80px + var(--safe-area-bottom))",
        paddingBottom: "calc(8px + var(--safe-area-bottom))",
      }}
    >
      {/* Background Layer - Semi-transparent with Blur for readability */}
      <div className={`absolute inset-0 transition-all duration-500 rounded-t-[32px] backdrop-blur-xl ${
        isNightMode 
          ? "bg-[#080E23]/80 border-t border-[#7D92D4]/20 shadow-2xl" 
          : "bg-white/80 border-t border-[#EADFC8]/30 shadow-[0_-10px_40px_rgba(93,86,78,0.05)]"
      }`}></div>

      <NavItem 
        icon={Calendar} 
        label="일정" 
        path="/calendar" 
        isActive={isActive("/calendar")} 
        isNightMode={isNightMode}
        navigate={navigate} 
      />
      
      <NavItem 
        icon={Wallet} 
        label="지원금" 
        path="/policy" 
        isActive={isActive("/policy")} 
        isNightMode={isNightMode}
        navigate={navigate} 
      />

      {/* Floating Home Button - Moonlight Glass Style */}
      <div className="relative z-10 mb-6 group">
        <div className={`absolute inset-0 rounded-full blur-xl scale-110 opacity-0 group-hover:opacity-100 transition-opacity ${
          isNightMode ? "bg-[#A3C68C]/30" : "bg-white/40"
        }`} />
        <button
          onClick={() => navigate("/main/parent")}
          className={`w-16 h-16 rounded-full flex flex-col items-center justify-center backdrop-blur-md shadow-lg transition-all active:scale-90 border relative z-10 ${
            isActive("/main/parent") 
              ? isNightMode 
                ? "bg-white/10 border-white/20 text-white shadow-[0_0_15px_rgba(255,255,255,0.3)]"
                : "bg-white border-[#F9F5F0] text-[#A3C68C] shadow-md"
              : isNightMode
                ? "bg-black/20 border-white/10 text-white/50 hover:bg-white/10 hover:text-white"
                : "bg-white border-[#F9F5F0] text-[#EADFC8] hover:text-[#A3C68C]"
          }`}
        >
          <Home size={28} strokeWidth={isActive("/main/parent") ? 3 : 2.5} />
        </button>
      </div>

      <NavItem 
        icon={Mic} 
        label="AI 챗봇" 
        path="/chat/parent" 
        isActive={isActive("/chat/parent")} 
        isNightMode={isNightMode}
        navigate={navigate} 
      />
      
      <NavItem 
        icon={Users} 
        label="커뮤니티" 
        path="/boards" 
        isActive={isActive("/boards")} 
        isNightMode={isNightMode}
        navigate={navigate} 
      />
    </div>
  );
};

const NavItem = ({ icon: Icon, label, path, isActive, isNightMode, navigate }: NavItemProps) => (
  <button
    onClick={() => navigate(path)}
    className={`relative z-10 flex flex-col items-center gap-1 pb-3 w-16 transition-all duration-300 active:scale-90 ${
      isActive 
        ? isNightMode ? "text-[#CCDBFF] font-black" : "text-[#A3C68C] font-black"
        : isNightMode ? "text-[#8EA6E8]/60 font-bold hover:text-[#CCDBFF]" : "text-[#EADFC8] font-bold hover:text-[#8B7E74]"
    }`}
  >
    <div className={`transition-transform duration-300 ${isActive ? "-translate-y-1" : "translate-y-0"}`}>
      <Icon size={24} strokeWidth={isActive ? 3 : 2.5} />
    </div>
    <span className="text-[10px] tracking-tight">{label}</span>
    {isActive && (
      <div className={`absolute bottom-1 w-1 h-1 rounded-full animate-in zoom-in duration-300 ${
        isNightMode ? "bg-[#CCDBFF]" : "bg-[#A3C68C]"
      }`} />
    )}
  </button>
);

export default BottomNav;