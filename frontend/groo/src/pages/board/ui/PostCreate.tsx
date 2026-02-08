import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Smile } from "lucide-react";
import { boardApi } from "../../../shared/api/board";
import { useAuthStore } from "../../../entities/user/model/store";
import { useBoardStore } from "../../../entities/board/model/store";
import { mileageApi } from "../../../shared/api/mileage";
import { NightBackground } from "../../main/ui/components/NightBackground";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";

const PostCreate = () => {
  const navigate = useNavigate();
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const [searchParams] = useSearchParams();
  const { boards, setBoards } = useBoardStore();
  
  const editPostIdParam = searchParams.get("postId");
  const editPostId = editPostIdParam ? Number(editPostIdParam) : null;
  const isEditMode = searchParams.get("mode") === "edit" && !!editPostId;
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedBoardId, setSelectedBoardId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const showAlert = (message: string) => { setModalMessage(message); setIsModalOpen(true); };

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const boardRes = await boardApi.getBoards();
        if (boardRes.data.code === "SUCCESS") {
          const boardList = boardRes.data.data.items || [];
          setBoards(boardList);
          const firstSelectable = boardList.find((b: any) => b.boardName !== "인기글");
          if (firstSelectable && !isEditMode) setSelectedBoardId(firstSelectable.boardId);
        }
        if (isEditMode && editPostId) {
          setIsLoading(true);
          const postRes = await boardApi.getPostDetail(editPostId);
          if (postRes.data.code === "SUCCESS") {
            setTitle(postRes.data.data.title ?? "");
            setContent(postRes.data.data.content ?? "");
            setSelectedBoardId(postRes.data.data.boardId);
          }
        }
      } catch (error) { console.error("Fetch error", error); } finally { setIsLoading(false); }
    };
    fetchInitialData();
  }, [editPostId, isEditMode, setBoards]);

  const handleComplete = async () => {
    if (!title.trim() || !content.trim() || isLoading) return;
    setIsLoading(true);
    try {
      if (isEditMode) await boardApi.updatePost(editPostId!, title, content);
      else {
        if (!selectedBoardId) { showAlert("게시판을 선택해주세요."); return; }
        await boardApi.createPost(selectedBoardId, title, content);
        await mileageApi.add(1).catch(() => {});
      }
      navigate(-1);
    } catch (e) { showAlert("저장에 실패했습니다."); } finally { setIsLoading(false); }
  };

  return (
    <div className={`min-h-[100dvh] flex flex-col font-nanum max-w-[450px] mx-auto overflow-hidden relative transition-colors duration-700 ${isNightMode ? "bg-[#0F172A] text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
      <NightBackground />
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      <header 
        className={`backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-6 border-b transition-colors duration-500 relative z-20 ${isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/50 border-[#EADFC8]/30"}`}
        style={{ 
          height: "calc(60px + var(--safe-area-top))",
          paddingTop: "var(--safe-area-top)"
        }}
      >
        <button onClick={() => navigate(-1)} className={`text-sm font-bold opacity-60 hover:opacity-100 transition-all ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>취소</button>
        <span className={`groo-header-title text-lg relative z-10 ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>{isEditMode ? "글수정" : "글쓰기"}</span>
        <button onClick={handleComplete} disabled={!title.trim() || !content.trim() || isLoading} className={`text-sm font-black transition-all relative z-10 ${title.trim() && content.trim() ? "text-[#A3C68C]" : "opacity-20 pointer-events-none"}`}>{isEditMode ? "수정" : "완료"}</button>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 animate-in slide-in-from-bottom-4 duration-500 relative z-10 scrollbar-hide">
        <div className={`rounded-[32px] p-8 border transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-white shadow-sm"}`}>
          <input
            className={`w-full py-4 text-xl font-black border-b outline-none transition-all ${isNightMode ? "bg-transparent border-white/10 text-white placeholder:text-white/20" : "bg-transparent border-gray-50 text-[#5D564E] placeholder:text-[#EADFC8]/50"}`}
            placeholder="제목을 입력해 주세요"
            value={title}
            onChange={e => setTitle(e.target.value)}
            disabled={isLoading}
          />
          {!isEditMode && (
            <div className="py-8 shrink-0">
              <label className={`text-[10px] font-black uppercase tracking-widest mb-4 block opacity-40 ${isNightMode ? "text-white" : ""}`}>게시판 선택</label>
              <div className="flex gap-2 flex-wrap">
                {boards.filter((b: any) => b.boardName !== "인기글").map((b: any) => (
                  <button key={b.boardId} type="button" onClick={() => setSelectedBoardId(b.boardId)} className={`px-5 py-2 rounded-full text-xs font-black transition-all ${selectedBoardId === b.boardId ? (isNightMode ? "bg-white text-[#0F172A]" : "bg-[#A3C68C] text-white shadow-md") : (isNightMode ? "bg-white/5 text-white/40 border border-white/10" : "bg-white text-[#8B7E74] border border-[#EADFC8]/30")}`}>{b.boardName}</button>
                ))}
              </div>
            </div>
          )}
          <textarea
            className={`w-full flex-1 py-6 text-base font-medium outline-none resize-none leading-relaxed min-h-[300px] transition-all ${isNightMode ? "bg-transparent text-white placeholder:text-white/20" : "bg-transparent text-[#5D564E] placeholder:text-[#EADFC8]/50"}`}
            placeholder="나누고 싶은 따뜻한 이야기를 적어주세요."
            value={content}
            onChange={e => setContent(e.target.value)}
            disabled={isLoading}
          />
        </div>
        <div className={`rounded-[24px] p-5 border flex items-start gap-3 transition-all ${isNightMode ? "bg-white/5 border-white/5" : "bg-[#E6F5EB]/60 border-white"}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isNightMode ? "bg-white/10 text-white" : "bg-white text-[#A3C68C]"}`}><Smile size={18} strokeWidth={3} /></div>
          <p className={`text-[12px] font-bold leading-relaxed opacity-60 ${isNightMode ? "text-white" : ""}`}>작성하신 글은 커뮤니티 가이드라인에 따라 관리됩니다.<br />서로를 존중하는 예쁜 마음으로 글을 남겨주세요.</p>
        </div>
      </div>
    </div>
  );
};

export default PostCreate;