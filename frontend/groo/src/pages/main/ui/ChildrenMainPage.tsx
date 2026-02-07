import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Users, Sparkles, MessageCircle } from "lucide-react";
import { childApi, type ChildData } from "../../../shared/api/child";
import { memberApi } from "../../../shared/api/member";
import { useAuthStore } from "../../../entities/user/model/store";
import Modal from "../../../shared/ui/Modal/Modal";
import { RotatingEarth } from "./components/RotatingEarth";
import treeBasic from "../../chat/assets/tree_basic.png";

const ChildrenMainPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useAuthStore();
  const [children, setChildren] = useState<ChildData[]>([]);
  const [selectedChild, setSelectedChild] = useState<ChildData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [redirectPath, setRedirectPath] = useState<string | null>(null);

  const showGuardModal = (message: string, nextPath: string) => {
    setModalMessage(message);
    setRedirectPath(nextPath);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    if (redirectPath) {
      navigate(redirectPath, { replace: true });
      setRedirectPath(null);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        let childRes = await childApi.getChildren();

        // 아바타 적용 직후 일시적인 빈 목록 응답을 완화하기 위해 1회 재조회
        if (childRes.code === "SUCCESS" && childRes.data.length === 0) {
          await new Promise((resolve) => setTimeout(resolve, 250));
          const retryRes = await childApi.getChildren();
          if (retryRes.code === "SUCCESS") {
            childRes = retryRes;
          }
        }

        if (childRes.code === "SUCCESS") {
          setChildren(childRes.data);
          if (childRes.data.length === 0) {
            showGuardModal("등록된 아이가 없어요. 먼저 아이를 등록해주세요.", "/profile/child/new");
            return;
          }

          const selectedChildId = location.state?.selectedChildId;
          if (!selectedChildId) {
            // 선택 정보가 없으면 첫 번째 아이를 기본 선택해 화면 진입을 유지
            setSelectedChild(childRes.data[0]);
          } else {
            const child = childRes.data.find((c) => c.childId === selectedChildId);
            setSelectedChild(child ?? childRes.data[0]);
          }
        }

        const memberRes = await memberApi.getMe();
        if (memberRes.code === "SUCCESS") {
          setUser(memberRes.data);
        }
      } catch (error) {
        console.error("Failed to fetch data", error);
        showGuardModal("아이 정보를 불러오지 못했어요. 다시 시도해주세요.", "/main/parent");
      }
    };
    fetchData();
  }, [setUser, location.state?.selectedChildId]);

  const today = new Date();
  const dateString = `${today.getMonth() + 1}월 ${today.getDate()}일`;

  return (
    <div className="relative w-full h-[calc(100vh-80px)] bg-[#F9F5F0] text-slate-800 overflow-hidden font-nanum max-w-[450px] mx-auto box-border flex flex-col">
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={handleModalClose} />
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
            <div className="mb-2 flex flex-col items-center bg-white/45 px-5 py-2.5 rounded-2xl border border-white/60 backdrop-blur-sm shadow-sm">
              <span className="text-[24px] leading-tight font-black text-[#7A4F2E] tracking-tight">
                {selectedChild?.nickname || "우리 아이"}
              </span>
              <span className="text-[12px] font-black text-[#6F8F74] mt-0.5">
                {dateString}
              </span>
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
                className="relative w-56 h-56 sm:w-64 sm:h-64 object-contain drop-shadow-2xl"
              />
            </motion.div>
          </div>

          {/* Action Buttons - Cute Tree Style for Kids */}
          <div className="w-full space-y-4 mb-8 max-w-[340px] shrink-0">
            <button
              className="w-full bg-white/85 backdrop-blur-md rounded-[28px] p-4 flex items-center gap-4 shadow-lg shadow-black/5 hover:scale-[1.03] active:scale-95 transition-all border border-[#F3E9DA] group relative"
              onClick={() =>
                navigate("/avatar", {
                  state: selectedChild ? { selectedChildId: selectedChild.childId } : undefined,
                })
              }
            >
              <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(140deg,#FFD770_0%,#FFB55A_100%)] flex items-center justify-center text-white shadow-md group-hover:rotate-12 transition-transform">
                <Sparkles size={22} />
              </div>
              <div className="text-left flex-1">
                <div className="text-[18px] font-black text-[#7A4F2E] leading-tight">
                  쑥쑥이 꾸며주기
                </div>
                <div className="text-[12px] font-bold text-[#6F8F74] mt-0.5">
                  모자랑 옷을 골라서 예쁘게 꾸며봐요
                </div>
              </div>
            </button>

            <button
              className="w-full bg-white/85 backdrop-blur-md rounded-[28px] p-4 flex items-center gap-4 shadow-lg shadow-black/5 hover:scale-[1.03] active:scale-95 transition-all border border-[#E4EFE7] group relative"
              onClick={() => navigate("/chat/children")}
            >
              <div className="w-12 h-12 rounded-2xl bg-[linear-gradient(140deg,#A7D39D_0%,#83BF8D_100%)] flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform">
                <MessageCircle size={22} />
              </div>
              <div className="text-left flex-1">
                <div className="text-[18px] font-black text-[#7A4F2E] leading-tight">
                  쑥쑥이랑 대화하기
                </div>
                <div className="text-[12px] font-bold text-[#6F8F74] mt-0.5">
                  오늘 기분이 어떤지 쑥쑥이에게 말해봐요
                </div>
              </div>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ChildrenMainPage;
