import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MoreVertical, Heart, MessageCircle, X } from "lucide-react";
import { boardApi } from "../../../shared/api/board";
import { mileageApi } from "../../../shared/api/mileage";
import { useAuthStore } from "../../../entities/user/model/store";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";

interface PostDetailData {
  postId: number;
  boardId: number;
  title: string;
  memberId: number;
  createdAt: string;
  recommendationCount: number;
  content: string;
  lastEditedAt: string;
  liked?: boolean;
}

interface Comment {
  postCommentId: number;
  memberId: number;
  content?: string;
  commentContent?: string;
  createdAt: string;
  recommendationCount: number;
  parentId: number | null;
}

const PostDetail = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [post, setPost] = useState<PostDetailData | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingCommentText, setEditingCommentText] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (message: string) => {
    setModalMessage(message);
    setIsModalOpen(true);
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

        if (postRes.data.code === "SUCCESS") {
          setPost(postRes.data.data);
          setLikeCount(postRes.data.data.recommendationCount || 0);
        }
        setIsLiked(likedRes.data?.data?.recommended || false);
        if (commentRes.data.code === "SUCCESS") {
          setComments(commentRes.data.data.items);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [postId]);

  const handleLikeToggle = async () => {
    if (!postId || isActionLoading) return;
    setIsActionLoading(true);
    try {
      if (isLiked) {
        await boardApi.cancelRecommendPost(Number(postId));
        setIsLiked(false);
        setLikeCount((prev) => prev - 1);
      } else {
        await boardApi.recommendPost(Number(postId));
        setIsLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    } catch (error) {
      showAlert("좋아요 처리 중 오류가 발생했습니다.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCommentSubmit = async () => {
    if (!commentText.trim() || isActionLoading || !postId) return;
    setIsActionLoading(true);
    try {
      await boardApi.createComment(Number(postId), commentText);
      try {
        await mileageApi.add(1);
      } catch (mileageError) {
        console.error("마일리지 추가 실패:", mileageError);
      }
      setCommentText("");
      setShowCommentInput(false);
      const commentRes = await boardApi.getComments(Number(postId));
      if (commentRes.data.code === "SUCCESS") {
        setComments(commentRes.data.data.items);
      }
    } catch (error) {
      showAlert("댓글 작성에 실패했습니다.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCommentUpdate = async (commentId: number) => {
    if (!postId || !editingCommentText.trim() || isActionLoading) return;
    setIsActionLoading(true);
    try {
      await boardApi.updateComment(Number(postId), commentId, editingCommentText);
      const commentRes = await boardApi.getComments(Number(postId));
      if (commentRes.data.code === "SUCCESS") {
        setComments(commentRes.data.data.items);
      }
      setEditingCommentId(null);
      setEditingCommentText("");
    } catch (error) {
      showAlert("댓글 수정에 실패했습니다.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleCommentDelete = async (commentId: number) => {
    if (!postId || isActionLoading) return;
    if (!confirm("댓글을 삭제하시겠습니까?")) return;
    setIsActionLoading(true);
    try {
      await boardApi.deleteComment(Number(postId), commentId);
      const commentRes = await boardApi.getComments(Number(postId));
      if (commentRes.data.code === "SUCCESS") {
        setComments(commentRes.data.data.items);
      }
    } catch (error) {
      showAlert("댓글 삭제에 실패했습니다.");
    } finally {
      setIsActionLoading(false);
    }
  };

  if (isLoading) return (
    <div className="flex justify-center items-center h-screen font-nanum text-gray-400 font-bold">
      데이터를 불러오는 중...
    </div>
  );
  if (!post) return (
    <div className="flex justify-center items-center h-screen font-nanum text-gray-400 font-bold">
      게시글을 찾을 수 없습니다.
    </div>
  );

  return (
    <div className="bg-[#F9F5F0] h-screen flex flex-col font-nanum max-w-[450px] mx-auto relative">
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      {/* 헤더 */}
      <header className="flex justify-between items-center h-[60px] px-6 bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-sm transition-all">
        <button 
          onClick={() => navigate(-1)} 
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors active:scale-90"
        >
          <ArrowLeft size={24} className="text-[#5D564E]" strokeWidth={2.5} />
        </button>
        <h2 className="text-lg font-extrabold text-[#5D564E] tracking-tight italic opacity-80">Story</h2>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors active:scale-90">
          <MoreVertical size={24} className="text-[#8B7E74]" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6 animate-in slide-in-from-bottom-4 duration-500">
        {/* 게시글 카드 */}
        <div className="bg-white rounded-[32px] p-6 shadow-sm mb-6 border border-white">
          <div className="mb-6">
            <h1 className="text-2xl font-black text-[#5D564E] leading-snug mb-4">{post.title}</h1>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#E6F5EB] flex items-center justify-center text-[#A3C68C] shadow-inner">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
              <div>
                <p className="text-sm font-black text-gray-700">{(post as any).nickname || `사용자 ${post.memberId}`}</p>
                <div className="flex items-center gap-2 text-[11px] text-[#8B7E74] font-bold mt-0.5">
                  <span>{post.createdAt.split(" ")[0]}</span>
                  <span className="w-0.5 h-0.5 rounded-full bg-[#EADFC8]"></span>
                  <span>조회 107</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-[15px] text-gray-600 leading-relaxed min-h-[120px] whitespace-pre-wrap font-medium">
            {post.content}
          </div>
        </div>

        {/* 댓글 목록 */}
        <div className="pb-24">
          <h3 className="text-[11px] font-black text-[#A3C68C] uppercase tracking-widest mb-4 flex items-center gap-2 px-2">
            <MessageCircle size={16} strokeWidth={3} />
            Comments <span className="opacity-60">{comments.length}</span>
          </h3>
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment.postCommentId} className="flex gap-3 group animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-backwards" style={{ animationDelay: `${comment.postCommentId % 5 * 50}ms` }}>
                <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-[#EADFC8] shadow-sm shrink-0 mt-1">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
                <div className="flex-1">
                  <div className="bg-white rounded-2xl rounded-tl-none p-4 shadow-sm border border-gray-50 relative">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-black text-gray-700">{(comment as any).nickname || `익명`}</span>
                      <span className="text-[10px] text-[#8B7E74] font-bold">{comment.createdAt.split(" ")[0]}</span>
                    </div>
                    
                    {editingCommentId === comment.postCommentId ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          value={editingCommentText}
                          onChange={(e) => setEditingCommentText(e.target.value)}
                          className="w-full p-3 bg-gray-50 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#A3C68C]/20 transition-all resize-none"
                          rows={3}
                          autoFocus
                        />
                        <div className="flex gap-2 justify-end">
                          <button onClick={() => setEditingCommentId(null)} className="text-xs font-bold text-gray-400 px-3 py-1.5 hover:bg-gray-100 rounded-lg transition-colors">취소</button>
                          <button onClick={() => handleCommentUpdate(comment.postCommentId)} className="text-xs font-bold text-[#A3C68C] px-3 py-1.5 bg-[#E6F5EB] rounded-lg hover:bg-[#D4EAD9] transition-colors">저장</button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[13px] text-gray-600 leading-snug">{comment.commentContent || comment.content}</p>
                    )}
                  </div>
                  
                  {user?.memberId === comment.memberId && editingCommentId !== comment.postCommentId && (
                    <div className="flex gap-3 mt-1 ml-2">
                      <button onClick={() => { setEditingCommentId(comment.postCommentId); setEditingCommentText(comment.commentContent || comment.content || ""); }} className="text-[10px] font-bold text-[#8B7E74] hover:text-[#5D564E] transition-colors">수정</button>
                      <button onClick={() => handleCommentDelete(comment.postCommentId)} className="text-[10px] font-bold text-red-300 hover:text-red-400 transition-colors">삭제</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 하단 고정 액션 바 */}
      <footer className="h-[80px] px-6 flex items-center justify-between bg-white/90 backdrop-blur-lg shadow-[0_-10px_30px_rgba(93,86,78,0.05)] rounded-t-[30px] fixed bottom-0 w-full max-w-[450px]">
        <button 
          onClick={handleLikeToggle}
          disabled={isActionLoading}
          className={`flex items-center gap-2 px-5 py-3 rounded-full transition-all active:scale-95 shadow-sm border ${
            isLiked 
              ? "bg-[#FFF0E3] border-[#FFE4D6] text-[#F4A261]" 
              : "bg-white border-gray-100 text-gray-400 hover:bg-gray-50"
          }`}
        >
          <Heart size={22} fill={isLiked ? "currentColor" : "none"} strokeWidth={2.5} className={isLiked ? "animate-pulse" : ""} />
          <span className="text-sm font-extrabold">{likeCount}</span>
        </button>
        
        <button 
          onClick={() => setShowCommentInput(true)}
          className="flex-1 ml-3 bg-[#5D564E] text-white h-[50px] rounded-full font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#5D564E]/20 active:scale-[0.98] transition-all hover:bg-[#6d665e]"
        >
          <MessageCircle size={20} />
          따뜻한 댓글 남기기
        </button>
      </footer>

      {/* 댓글 입력 시트 (Bottom Sheet 형태) */}
      {showCommentInput && (
        <div className="fixed inset-0 bg-black/40 flex items-end justify-center z-[200] p-0 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-[450px] rounded-t-[32px] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-[#50483d]">댓글 작성</h3>
              <button onClick={() => setShowCommentInput(false)} className="p-2 -mr-2 text-gray-400 hover:text-gray-600 transition-colors">
                <X size={24} />
              </button>
            </div>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="따뜻한 댓글을 남겨주세요."
              className="w-full h-32 p-4 bg-gray-50 border border-gray-100 rounded-2xl resize-none outline-none focus:border-[#8A9A6D] focus:bg-white transition-all text-sm leading-relaxed"
              autoFocus
            />
            <div className="mt-6">
              <Button
                variant="primary"
                size="full"
                onClick={handleCommentSubmit}
                isLoading={isActionLoading}
                disabled={!commentText.trim()}
              >
                등록하기
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostDetail;
