import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Calendar, Wallet, Home, Mic, Users } from "lucide-react";

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[450px] h-[80px] flex justify-around items-end pb-2 z-[1000]">
      {/* Background with Blur */}
      <div className="absolute inset-0 bg-white/70 backdrop-blur-xl border-t border-white/50 rounded-t-[20px] shadow-[0_-10px_40px_rgba(0,0,0,0.05)]"></div>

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

      {/* Floating Home Button */}
      <div className="relative z-10 mb-6">
        <button
          onClick={() => navigate("/main/parent")}
          className={`w-16 h-16 rounded-full flex flex-col items-center justify-center shadow-lg transition-transform active:scale-95 border-4 border-[#F0F7F2] ${
            isActive("/main/parent") 
              ? "bg-gradient-to-b from-[#A5D6A7] to-[#81C784] text-white" 
              : "bg-white text-slate-400"
          }`}
        >
          <Home size={28} strokeWidth={2.5} />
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

const NavItem = ({ icon: Icon, label, path, isActive, navigate }: any) => (
  <button
    onClick={() => navigate(path)}
    className={`relative z-10 flex flex-col items-center gap-1 pb-3 w-16 transition-colors ${
      isActive ? "text-[#5C715E] font-bold" : "text-slate-400 font-medium hover:text-slate-500"
    }`}
  >
    <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
    <span className="text-[10px]">{label}</span>
  </button>
);

export default BottomNav;
