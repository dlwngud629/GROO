import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MoreVertical, Heart, MessageCircle, X } from "lucide-react";
import { boardApi } from "../../../shared/api/board";
import { mileageApi } from "../../../shared/api/mileage";
import { useAuthStore } from "../../../entities/user/model/store";
import { useBoardStore } from "../../../entities/board/model/store";
import { NightBackground } from "../../main/ui/components/NightBackground";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";

interface PostDetailData {
  postId: number;
  boardId: number;
  title: string;
  memberId: number;
  nickname?: string;
  createdAt: string;
  recommendationCount: number;
  content: string;
  lastEditedAt: string;
  liked?: boolean;
}

interface Comment {
  postCommentId: number;
  memberId: number;
  nickname?: string;
  content?: string;
  commentContent?: string;
  createdAt: string;
  recommendationCount: number;
  parentId: number | null;
}

const formatCreatedAtLabel = (createdAt?: string): string => {
  if (!createdAt) return "-";
  const [date, time] = createdAt.split(" ");
  if (!time) return date;
  return `${date} ${time.slice(0, 5)}`;
};

const PostDetail = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const updatePostInList = useBoardStore((state) => state.updatePostInList);
  const removePostInList = useBoardStore((state) => state.removePostInList);
  const setLikedPost = useBoardStore((state) => state.setLikedPost);
  
  const [post, setPost] = useState<PostDetailData | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [showPostMenu, setShowPostMenu] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const postMenuRef = useRef<HTMLDivElement | null>(null);

  const showAlert = (message: string) => { setModalMessage(message); setIsModalOpen(true); };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCommentText(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(Math.max(e.target.scrollHeight, 128), 300)}px`;
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!postId) return;
      setIsLoading(true);
      try {
        const [postRes, commentRes, likedRes] = await Promise.all([
          boardApi.getPostDetail(Number(postId)),
          boardApi.getComments(Number(postId)),
          boardApi.checkRecommendation(Number(postId)),
        ]);
        if (postRes.data.code === "SUCCESS") { setPost(postRes.data.data); setLikeCount(postRes.data.data.recommendationCount || 0); }
        const liked = likedRes.data?.data?.recommended === true;
        setIsLiked(liked);
        setLikedPost(Number(postId), liked);
        if (commentRes.data.code === "SUCCESS") setComments(commentRes.data.data.items || []);
      } catch (error) { console.error("Fetch error", error); } finally { setIsLoading(false); }
    };
    fetchData();
  }, [postId, setLikedPost]);

  useEffect(() => {
    const handleOutsideClick = (e: any) => { if (postMenuRef.current && !postMenuRef.current.contains(e.target)) setShowPostMenu(false); };
    if (showPostMenu) document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showPostMenu]);

  const handleLikeToggle = async () => {
    if (!postId || isActionLoading) return;
    const nextLiked = !isLiked;
    const nextLikeCount = Math.max(0, likeCount + (nextLiked ? 1 : -1));
    setIsLiked(nextLiked);
    setLikeCount(nextLikeCount);
    setLikedPost(Number(postId), nextLiked);
    if (post) { const updated = { ...post, liked: nextLiked, recommendationCount: nextLikeCount }; setPost(updated); updatePostInList(updated); }
    setIsActionLoading(true);
    try { if (nextLiked) await boardApi.recommendPost(Number(postId)); else await boardApi.cancelRecommendPost(Number(postId)); } 
    catch (e) { showAlert("오류가 발생했습니다."); } finally { setIsActionLoading(false); }
  };

  const handlePostDelete = async () => {
    if (!post || isActionLoading) return;
    setIsActionLoading(true);
    try { await boardApi.deletePost(post.postId); removePostInList(post.postId); navigate("/boards", { replace: true }); } 
    catch (e) { showAlert("삭제에 실패했습니다."); } finally { setIsActionLoading(false); }
  };

  const handleCommentSubmit = async () => {
    if (!commentText.trim() || isActionLoading || !postId) return;
    setIsActionLoading(true);
    try {
      await boardApi.createComment(Number(postId), commentText);
      await mileageApi.add(1).catch(() => {});
      setCommentText(""); setShowCommentInput(false);
      const res = await boardApi.getComments(Number(postId));
      if (res.data.code === "SUCCESS") setComments(res.data.data.items || []);
    } finally { setIsActionLoading(false); }
  };

  if (isLoading) return <div className={`h-[100dvh] flex items-center justify-center font-nanum font-bold relative ${isNightMode ? "bg-[#0F172A] text-white/40" : "bg-[#F9F5F0] text-gray-400"}`}><NightBackground /> <span className="relative z-10">불러오는 중...</span></div>;
  if (!post) return <div className="h-[100dvh] flex items-center justify-center">게시글을 찾을 수 없습니다.</div>;

  return (
    <div className={`h-[100dvh] flex flex-col font-nanum max-w-[450px] mx-auto overflow-hidden relative transition-colors duration-700 ${isNightMode ? "bg-[#0F172A] text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
      <NightBackground />
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      <header 
        className={`shrink-0 backdrop-blur-md z-50 flex items-center justify-between px-6 border-b transition-colors duration-500 ${isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/50 border-b border-[#EADFC8]/30"}`}
        style={{ 
          height: "calc(60px + var(--safe-area-top))",
          paddingTop: "var(--safe-area-top)"
        }}
      >
        <button onClick={() => navigate(-1)} className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-95 relative z-10 ${isNightMode ? "bg-white/10 text-white border border-white/20" : "bg-white/80 text-[#5D564E] border border-white shadow-sm"}`}><ArrowLeft size={22} strokeWidth={3} /></button>
        <span className="groo-header-title text-lg relative z-10">게시글</span>
        <div className="relative z-10" ref={postMenuRef}>
          {user?.memberId === post.memberId && <button onClick={() => setShowPostMenu(!showPostMenu)} className={`w-10 h-10 flex items-center justify-center rounded-full transition-all ${isNightMode ? "bg-white/5" : "bg-white/50"}`}><MoreVertical size={24} /></button>}
          {showPostMenu && <div className={`absolute right-0 mt-2 w-28 rounded-2xl border shadow-2xl overflow-hidden z-[120] ${isNightMode ? "bg-[#1E293B] border-white/10" : "bg-white border-gray-100"}`}><button onClick={() => navigate(`/boards/create?mode=edit&postId=${post.postId}`)} className="w-full px-4 py-3 text-left text-sm font-bold hover:bg-white/5 transition-all">수정</button><button onClick={handlePostDelete} className="w-full px-4 py-3 text-left text-sm font-bold text-red-400 hover:bg-red-500/10 transition-all">삭제</button></div>}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8 animate-in slide-in-from-bottom-4 duration-500 relative z-10 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <div className={`rounded-[32px] p-8 border transition-all duration-500 ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md shadow-sm" : "bg-white border-white shadow-sm"}`}>
          <h1 className={`text-2xl font-black leading-snug mb-6`}>{post.title}</h1>
          <div className="flex items-center gap-3 mb-8 opacity-80">
            <div className={`w-11 h-11 rounded-full flex items-center justify-center ${isNightMode ? "bg-white/10" : "bg-[#E6F5EB] text-[#A3C68C]"}`}><MessageCircle size={24} /></div>
            <div><p className="text-sm font-black">{post.nickname || "익명"}</p><p className="text-[11px] font-bold opacity-40">{formatCreatedAtLabel(post.createdAt)}</p></div>
          </div>
          <div className="text-[15px] leading-relaxed whitespace-pre-wrap font-medium opacity-90">{post.content}</div>
        </div>

        <div className="space-y-4">
          <h3 className={`text-[11px] font-black uppercase tracking-widest px-2 opacity-40`}>Comments ({comments.length})</h3>
          {comments.map(c => {
            const isAuthor = c.memberId === post.memberId;
            return (
              <div key={c.postCommentId} className={`rounded-2xl rounded-tl-none p-4 border transition-all ${isNightMode ? "bg-white/5 border-white/5" : "bg-white border-gray-50 shadow-sm"}`}>
                <div className="flex justify-between mb-1 opacity-60">
                  <span className="text-xs font-black">
                    {c.nickname || "익명"}
                    {isAuthor && <span className={`ml-1 text-[10px] ${isNightMode ? "text-[#A3C68C]" : "text-[#7FA669]"}`}>(작성자)</span>}
                  </span>
                  <span className="text-[10px] font-bold">{formatCreatedAtLabel(c.createdAt)}</span>
                </div>
                <p className="text-[13px] leading-snug opacity-80">{c.commentContent || c.content}</p>
              </div>
            );
          })}
        </div>
      </div>

      <footer className={`shrink-0 min-h-[80px] pb-[var(--safe-area-bottom)] px-6 flex items-center justify-between border-t transition-colors duration-500 relative z-10 ${isNightMode ? "bg-[#0F172A] border-white/10" : "bg-white border-[#EADFC8]/30"}`}>
        <button onClick={handleLikeToggle} className={`flex items-center gap-2 px-5 py-3 rounded-full transition-all border ${isLiked ? "bg-[#FFF0E3] text-[#F4A261] border-[#FFE4D6]" : isNightMode ? "bg-white/5 border-white/10 text-white/40" : "bg-white border-gray-100 text-gray-300"}`}><Heart size={22} fill={isLiked ? "currentColor" : "none"} strokeWidth={2.5} /><span className="text-sm font-black">{likeCount}</span></button>
        <button onClick={() => setShowCommentInput(true)} className={`flex-1 ml-3 h-[50px] rounded-full font-black text-sm flex items-center justify-center gap-2 text-white ${isNightMode ? "bg-white/10 hover:bg-white/20" : "bg-[#5D564E]"}`}><MessageCircle size={20} /> 댓글쓰기</button>
      </footer>

      {showCommentInput && (
        <div className="fixed inset-0 flex items-end justify-center z-[200] bg-black/60 animate-in fade-in" onClick={() => setShowCommentInput(false)}>
          <div className={`w-full max-w-[450px] rounded-t-[32px] p-8 shadow-2xl animate-in slide-in-from-bottom duration-500 ${isNightMode ? "bg-[#1E293B] border-t border-white/10" : "bg-white"}`} onClick={e => e.stopPropagation()}>
            <textarea 
              value={commentText} 
              onChange={handleTextareaChange}
              placeholder="따뜻한 댓글을 남겨주세요" 
              className={`w-full p-4 rounded-2xl resize-none outline-none text-sm transition-all overflow-y-auto ${isNightMode ? "bg-white/5 border border-white/10 text-white" : "bg-gray-50 border border-gray-100"}`} 
              style={{ height: "128px" }}
              autoFocus 
            />
            <div className="mt-6"><Button variant="primary" size="full" onClick={handleCommentSubmit} isLoading={isActionLoading} disabled={!commentText.trim()}>등록하기</Button></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostDetail;