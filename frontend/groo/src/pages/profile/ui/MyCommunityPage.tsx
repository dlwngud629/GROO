import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronRight, FileText, MessageSquare, Sparkles } from "lucide-react";
import { boardApi } from "../../../shared/api/board";
import { useAuthStore } from "../../../entities/user/model/store";
import Modal from "../../../shared/ui/Modal/Modal";

type TabType = "posts" | "comments";
type ActivitySortType = "latest" | "oldest";

interface MyPostItem {
  postId: number;
  boardId: number;
  boardName?: string;
  title: string;
  content?: string | null;
  createdAt: string;
  recommendationCount?: number;
}

interface MyCommentItem {
  postCommentId: number;
  postId: number;
  boardId: number;
  boardName?: string;
  title?: string;
  commentContent?: string;
  createdAt: string;
}

interface CursorResult<T> { items: T[]; nextCursor: number | null; }
const PAGE_SIZE = 20;

const MyCommunityPage = () => {
  const navigate = useNavigate();
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const [activeTab, setActiveTab] = useState<TabType>("posts");
  const [myPosts, setMyPosts] = useState<MyPostItem[]>([]);
  const [myComments, setMyComments] = useState<MyCommentItem[]>([]);
  const [postsNextCursor, setPostsNextCursor] = useState<number | null>(null);
  const [commentsNextCursor, setCommentsNextCursor] = useState<number | null>(null);
  const [keywordInput, setKeywordInput] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [sort, setSort] = useState<ActivitySortType>("latest");
  const [isPostsLoading, setIsPostsLoading] = useState(true);
  const [isCommentsLoading, setIsCommentsLoading] = useState(true);
  const [isPostsMoreLoading, setIsPostsMoreLoading] = useState(false);
  const [isCommentsMoreLoading, setIsCommentsMoreLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const postsRequestSeqRef = useRef(0);
  const commentsRequestSeqRef = useRef(0);

  const showAlert = (message: string) => { setModalMessage(message); setIsModalOpen(true); };
  const handleBack = () => navigate(-1);

  const normalizeCursorResult = <T,>(response: any): CursorResult<T> => {
    const data = response?.data?.data || {};
    return { items: (data.items || []) as T[], nextCursor: typeof data.nextCursor === "number" ? data.nextCursor : null };
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedKeyword(keywordInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [keywordInput]);

  const fetchPosts = async ({ cursor, append }: { cursor?: number; append: boolean }) => {
    const requestId = ++postsRequestSeqRef.current;
    if (append) setIsPostsMoreLoading(true); else setIsPostsLoading(true);
    try {
      const response = await boardApi.getMyPosts({ cursor, size: PAGE_SIZE, keyword: debouncedKeyword || undefined, sort });
      if (requestId !== postsRequestSeqRef.current) return;
      const normalized = normalizeCursorResult<MyPostItem>(response);
      if (append) setMyPosts(prev => [...prev, ...normalized.items]); else setMyPosts(normalized.items);
      setPostsNextCursor(normalized.nextCursor);
    } catch (error) { showAlert("내 게시글을 불러오지 못했습니다."); } finally { if (requestId === postsRequestSeqRef.current) { setIsPostsMoreLoading(false); setIsPostsLoading(false); } }
  };

  const fetchComments = async ({ cursor, append }: { cursor?: number; append: boolean }) => {
    const requestId = ++commentsRequestSeqRef.current;
    if (append) setIsCommentsMoreLoading(true); else setIsCommentsLoading(true);
    try {
      const response = await boardApi.getMyComments({ cursor, size: PAGE_SIZE, keyword: debouncedKeyword || undefined, sort });
      if (requestId !== commentsRequestSeqRef.current) return;
      const normalized = normalizeCursorResult<MyCommentItem>(response);
      if (append) setMyComments(prev => [...prev, ...normalized.items]); else setMyComments(normalized.items);
      setCommentsNextCursor(normalized.nextCursor);
    } catch (error) { showAlert("내 댓글을 불러오지 못했습니다."); } finally { if (requestId === commentsRequestSeqRef.current) { setIsCommentsMoreLoading(false); setIsCommentsLoading(false); } }
  };

  useEffect(() => { if (activeTab === "posts") void fetchPosts({ append: false }); else void fetchComments({ append: false }); }, [activeTab, debouncedKeyword, sort]);

  const renderPosts = () => {
    if (myPosts.length === 0 && !isPostsLoading) return <EmptyState message={debouncedKeyword ? "검색 결과가 없어요." : "아직 작성한 글이 없어요."} isNightMode={isNightMode} />;
    return (
      <div className="space-y-4">
        {myPosts.map((post, index) => (
          <div key={post.postId} className={`rounded-[26px] p-6 border transition-all active:scale-[0.98] cursor-pointer group relative overflow-hidden animate-in slide-in-from-bottom-2 duration-500 fill-mode-backwards ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-white shadow-sm hover:shadow-md"}`} style={{ animationDelay: `${index * 30}ms` }} onClick={() => navigate(`/boards/${post.postId}`)}>
            <div className={`absolute top-0 left-10 w-8 h-1 rounded-full opacity-20 ${isNightMode ? "bg-white" : "bg-[#A3C68C]"}`} />
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 min-w-0">
                <h3 className={`text-[17px] font-black mb-2 truncate transition-colors leading-tight ${isNightMode ? "text-white group-hover:text-[#A3C68C]" : "text-[#5D564E] group-hover:text-[#A3C68C]"}`}>{post.title}</h3>
                <p className={`text-[13px] font-medium line-clamp-1 mb-3 opacity-40`}>{post.content || ""}</p>
                <div className="flex items-center gap-2 text-[10px] font-black opacity-30">
                  <span>{post.createdAt?.split(" ")[0]}</span>
                  {post.boardName && <><span>·</span><span>{post.boardName}</span></>}
                </div>
              </div>
              <div className={`w-8 h-8 rounded-2xl flex items-center justify-center transition-all ${isNightMode ? "bg-white/5 text-white/40" : "bg-gray-50 text-gray-300"}`}><ChevronRight size={18} strokeWidth={3} /></div>
            </div>
          </div>
        ))}
        {postsNextCursor !== null && <LoadMoreButton loading={isPostsMoreLoading} onClick={() => fetchPosts({ cursor: postsNextCursor, append: true })} label="게시글 더보기" isNightMode={isNightMode} />}
      </div>
    );
  };

  const renderComments = () => {
    if (myComments.length === 0 && !isCommentsLoading) return <EmptyState message={debouncedKeyword ? "검색 결과가 없어요." : "아직 작성한 댓글이 없어요."} isNightMode={isNightMode} />;
    return (
      <div className="space-y-4">
        {myComments.map((comment, index) => (
          <div key={comment.postCommentId} className={`rounded-[26px] p-6 border transition-all active:scale-[0.98] cursor-pointer group relative overflow-hidden animate-in slide-in-from-bottom-2 duration-500 fill-mode-backwards ${isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-white shadow-sm hover:shadow-md"}`} style={{ animationDelay: `${index * 30}ms` }} onClick={() => navigate(`/boards/${comment.postId}`)}>
            <div className={`absolute top-0 left-10 w-8 h-1 rounded-full opacity-20 ${isNightMode ? "bg-white" : "bg-[#F4A261]"}`} />
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 min-w-0">
                <p className={`text-[15px] font-black leading-snug mb-3 ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>{comment.commentContent || "내용 없음"}</p>
                <div className="flex items-center gap-2">
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md ${isNightMode ? "bg-white/10 text-white/60" : "bg-orange-50 text-orange-400"}`}>댓글 남긴 글</span>
                  <span className={`text-[10px] font-bold truncate opacity-30`}>{comment.title || "게시글 보기"}</span>
                </div>
                <div className="mt-2 text-[10px] font-black opacity-20 uppercase tracking-tighter">{comment.createdAt?.split(" ")[0]}</div>
              </div>
              <div className={`w-8 h-8 rounded-2xl flex items-center justify-center transition-all ${isNightMode ? "bg-white/5 text-white/40" : "bg-gray-50 text-gray-300"}`}><ChevronRight size={18} strokeWidth={3} /></div>
            </div>
          </div>
        ))}
        {commentsNextCursor !== null && <LoadMoreButton loading={isCommentsMoreLoading} onClick={() => fetchComments({ cursor: commentsNextCursor, append: true })} label="댓글 더보기" isNightMode={isNightMode} />}
      </div>
    );
  };

  return (
    <div className={`min-h-[100dvh] font-nanum max-w-[450px] mx-auto flex flex-col relative transition-colors duration-700 ${isNightMode ? "bg-transparent text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      <header 
        className={`backdrop-blur-md sticky top-0 z-50 flex items-center justify-between px-6 border-b transition-colors duration-500 ${isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/50 border-[#EADFC8]/30"}`}
        style={{ 
          height: "calc(60px + var(--safe-area-top))",
          paddingTop: "var(--safe-area-top)"
        }}
      >
        <button onClick={handleBack} className={`w-10 h-10 flex items-center justify-center rounded-full transition-all active:scale-95 ${isNightMode ? "bg-white/10 text-white border border-white/20" : "bg-white/80 text-[#5D564E] border border-white shadow-sm"}`}>
          <ArrowLeft size={22} strokeWidth={3} />
        </button>
        <span className="groo-header-title text-lg">나의 활동</span>
        <div className="w-10" />
      </header>

      <div className="px-6 pt-8 space-y-6">
        <div className={`h-12 rounded-2xl px-4 flex items-center border transition-all ${isNightMode ? "bg-white/5 border-white/10" : "bg-white border-[#EADFC8] shadow-sm"}`}>
          <input type="text" value={keywordInput} onChange={e => setKeywordInput(e.target.value)} placeholder={activeTab === "posts" ? "내 글 제목 검색" : "댓글 단 글 제목 검색"} className={`w-full bg-transparent outline-none text-sm font-bold ${isNightMode ? "text-white placeholder:text-white/20" : "text-[#5D564E] placeholder:text-[#B7AC9A]"}`} />
        </div>
        
        <div className="flex gap-2 justify-end">
          {['latest', 'oldest'].map(s => (
            <button key={s} onClick={() => setSort(s as ActivitySortType)} className={`h-8 px-3 rounded-full text-[10px] font-black transition-all ${sort === s ? (isNightMode ? "bg-white text-[#0F172A]" : "bg-[#5D564E] text-white") : (isNightMode ? "bg-white/5 text-white/40" : "bg-white text-[#8B7E74] border border-[#EADFC8]")}`}>{s === 'latest' ? '최신순' : '오래된순'}</button>
          ))}
        </div>

        <div className="flex gap-3 bg-white/5 p-1.5 rounded-[20px] border border-white/5">
          <button onClick={() => setActiveTab("posts")} className={`flex-1 py-3 px-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 ${activeTab === "posts" ? (isNightMode ? "bg-white/10 text-white" : "bg-[#A3C68C] text-white shadow-md") : "opacity-40"}`}><FileText size={16} strokeWidth={3} /> 작성한 글</button>
          <button onClick={() => setActiveTab("comments")} className={`flex-1 py-3 px-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 ${activeTab === "comments" ? (isNightMode ? "bg-white/10 text-white" : "bg-[#A3C68C] text-white shadow-md") : "opacity-40"}`}><MessageSquare size={16} strokeWidth={3} /> 작성한 댓글</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 animate-in fade-in duration-700 pb-24">
        {activeTab === "posts" ? renderPosts() : renderComments()}
      </div>
    </div>
  );
};

const LoadMoreButton = ({ loading, onClick, label, isNightMode }: any) => (
  <button onClick={onClick} disabled={loading} className={`w-full py-4 rounded-2xl font-black text-sm transition-all ${isNightMode ? "bg-white/5 text-white/40 border border-white/5" : "bg-white border-[#EADFC8] text-[#A3C68C] shadow-sm"}`}>{loading ? "불러오는 중..." : label}</button>
);

const EmptyState = ({ message, isNightMode }: any) => (
  <div className="text-center py-24 flex flex-col items-center animate-in fade-in duration-1000 opacity-20">
    <div className={`w-20 h-20 rounded-[32px] flex items-center justify-center border mb-6 ${isNightMode ? "border-white" : "border-[#EADFC8]"}`}><Sparkles size={32} /></div>
    <p className="font-black">{message}</p>
  </div>
);

export default MyCommunityPage;