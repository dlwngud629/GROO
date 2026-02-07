import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Calendar, Wallet, Home, Mic, Users } from "lucide-react";

interface NavItemProps {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  label: string;
  path: string;
  isActive: boolean;
  navigate: (path: string) => void;
}

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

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
      {/* Background with Blur - Glassmorphism style */}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-xl border-t border-[#EADFC8]/30 rounded-t-[32px] shadow-[0_-10px_40px_rgba(93,86,78,0.05)]"></div>

      <NavItem 
        icon={Calendar} 
        label="일정" 
        path="/calendar" 
        isActive={isActive("/calendar")} 
        navigate={navigate} 
      />
      
      <NavItem 
        icon={Wallet} 
        label="지원금" 
        path="/policy" 
        isActive={isActive("/policy")} 
        navigate={navigate} 
      />

      {/* Floating Home Button - Brighter Sprout Green Gradient */}
      <div className="relative z-10 mb-6 group">
        <div className="absolute inset-0 bg-[#8B7E74]/16 rounded-full blur-xl scale-125 opacity-0 group-hover:opacity-100 transition-opacity" />
        <button
          onClick={() => navigate("/main/parent")}
          className={`w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-lg transition-all active:scale-90 border-[6px] border-[#F9F5F0] relative z-10 ${
            isActive("/main/parent") 
              ? "bg-white text-[#A3C68C] shadow-[#A3C68C]/20"
              : "bg-white text-[#EADFC8] hover:text-[#8B7E74]"
          }`}
        >
          <Home size={28} strokeWidth={3} />
        </button>
      </div>

      <NavItem 
        icon={Mic} 
        label="AI 챗봇" 
        path="/chat/parent" 
        isActive={isActive("/chat/parent")} 
        navigate={navigate} 
      />
      
      <NavItem 
        icon={Users} 
        label="커뮤니티" 
        path="/boards" 
        isActive={isActive("/boards")} 
        navigate={navigate} 
      />
    </div>
  );
};

const NavItem = ({ icon: Icon, label, path, isActive, navigate }: NavItemProps) => (
  <button
    onClick={() => navigate(path)}
    className={`relative z-10 flex flex-col items-center gap-1 pb-3 w-16 transition-all duration-300 active:scale-90 ${
      isActive ? "text-[#A3C68C] font-black" : "text-[#EADFC8] font-bold hover:text-[#8B7E74]"
    }`}
  >
    <div className={`transition-transform duration-300 ${isActive ? "-translate-y-1" : "translate-y-0"}`}>
      <Icon size={24} strokeWidth={isActive ? 3 : 2.5} />
    </div>
    <span className="text-[10px] tracking-tight">{label}</span>
    {isActive && (
      <div className="absolute bottom-1 w-1 h-1 rounded-full bg-[#A3C68C] animate-in zoom-in duration-300" />
    )}
  </button>
);

export default BottomNav;
