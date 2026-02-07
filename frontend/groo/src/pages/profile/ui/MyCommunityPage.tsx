import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  FileText,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { boardApi } from "../../../shared/api/board";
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

interface CursorResult<T> {
  items: T[];
  nextCursor: number | null;
}

const PAGE_SIZE = 20;

const MyCommunityPage = () => {
  const navigate = useNavigate();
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

  const showAlert = (message: string) => {
    setModalMessage(message);
    setIsModalOpen(true);
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate("/profile", { replace: true });
  };

  const normalizeCursorResult = <T,>(response: any): CursorResult<T> => {
    const data = response?.data?.data || {};
    return {
      items: (data.items || []) as T[],
      nextCursor:
        typeof data.nextCursor === "number" ? data.nextCursor : null,
    };
  };

  useEffect(() => {
    const debounceTimer = window.setTimeout(() => {
      setDebouncedKeyword(keywordInput.trim());
    }, 300);

    return () => window.clearTimeout(debounceTimer);
  }, [keywordInput]);

  const fetchPosts = async ({
    cursor,
    append,
  }: {
    cursor?: number;
    append: boolean;
  }) => {
    const requestId = ++postsRequestSeqRef.current;
    if (append) {
      setIsPostsMoreLoading(true);
    } else {
      setIsPostsLoading(true);
    }

    try {
      const response = await boardApi.getMyPosts({
        cursor,
        size: PAGE_SIZE,
        keyword: debouncedKeyword || undefined,
        sort,
      });
      if (requestId !== postsRequestSeqRef.current) {
        return;
      }
      const normalized = normalizeCursorResult<MyPostItem>(response);
      if (append) {
        setMyPosts((prev) => [...prev, ...normalized.items]);
      } else {
        setMyPosts(normalized.items);
      }
      setPostsNextCursor(normalized.nextCursor);
    } catch (error) {
      if (requestId !== postsRequestSeqRef.current) {
        return;
      }
      console.error("내 게시글 조회 실패:", error);
      showAlert("내 게시글을 불러오지 못했습니다.");
    } finally {
      if (requestId === postsRequestSeqRef.current) {
        if (append) {
          setIsPostsMoreLoading(false);
        } else {
          setIsPostsLoading(false);
        }
      }
    }
  };

  const fetchComments = async ({
    cursor,
    append,
  }: {
    cursor?: number;
    append: boolean;
  }) => {
    const requestId = ++commentsRequestSeqRef.current;
    if (append) {
      setIsCommentsMoreLoading(true);
    } else {
      setIsCommentsLoading(true);
    }

    try {
      const response = await boardApi.getMyComments({
        cursor,
        size: PAGE_SIZE,
        keyword: debouncedKeyword || undefined,
        sort,
      });
      if (requestId !== commentsRequestSeqRef.current) {
        return;
      }
      const normalized = normalizeCursorResult<MyCommentItem>(response);
      if (append) {
        setMyComments((prev) => [...prev, ...normalized.items]);
      } else {
        setMyComments(normalized.items);
      }
      setCommentsNextCursor(normalized.nextCursor);
    } catch (error) {
      if (requestId !== commentsRequestSeqRef.current) {
        return;
      }
      console.error("내 댓글 조회 실패:", error);
      showAlert("내 댓글을 불러오지 못했습니다.");
    } finally {
      if (requestId === commentsRequestSeqRef.current) {
        if (append) {
          setIsCommentsMoreLoading(false);
        } else {
          setIsCommentsLoading(false);
        }
      }
    }
  };

  useEffect(() => {
    if (activeTab === "posts") {
      void fetchPosts({ append: false });
    } else {
      void fetchComments({ append: false });
    }
  }, [activeTab, debouncedKeyword, sort]);

  const loadMorePosts = async () => {
    if (postsNextCursor === null || isPostsMoreLoading || isPostsLoading) {
      return;
    }
    await fetchPosts({ cursor: postsNextCursor, append: true });
  };

  const loadMoreComments = async () => {
    if (commentsNextCursor === null || isCommentsMoreLoading || isCommentsLoading) {
      return;
    }
    await fetchComments({ cursor: commentsNextCursor, append: true });
  };

  const renderPosts = () => {
    if (myPosts.length === 0) {
      return (
        <EmptyState
          message={
            debouncedKeyword
              ? "검색 조건에 맞는 글이 없어요."
              : "아직 작성한 글이 없어요."
          }
        />
      );
    }

    return (
      <div className="space-y-4">
        {myPosts.map((post, index) => (
          <div
            key={post.postId}
            className="bg-white rounded-[32px] p-6 shadow-sm border border-white hover:shadow-md transition-all active:scale-[0.98] cursor-pointer group relative overflow-hidden animate-in slide-in-from-bottom-4 duration-500 fill-mode-backwards"
            style={{ animationDelay: `${index * 50}ms` }}
            onClick={() => navigate(`/boards/${post.postId}`)}
          >
            <div className="absolute top-0 left-10 w-8 h-1 bg-[#95B48A]/10 rounded-full" />
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-black text-gray-800 mb-2 truncate group-hover:text-[#95B48A] transition-colors">
                  {post.title || "제목 없음"}
                </h3>
                <p className="text-sm text-gray-400 font-medium line-clamp-1 mb-3">
                  {post.content || ""}
                </p>
                <div className="flex items-center gap-2 text-[10px] font-black text-[#95B48A] opacity-60 uppercase tracking-tighter">
                  <span>{post.createdAt?.split(" ")[0]}</span>
                  {post.boardName && (
                    <>
                      <span className="w-0.5 h-0.5 rounded-full bg-[#95B48A]" />
                      <span>{post.boardName}</span>
                    </>
                  )}
                </div>
              </div>
              <div className="w-8 h-8 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-[#95B48A]/10 group-hover:text-[#95B48A] transition-all">
                <ChevronRight size={18} strokeWidth={3} />
              </div>
            </div>
          </div>
        ))}

        {postsNextCursor !== null && (
          <LoadMoreButton
            loading={isPostsMoreLoading}
            onClick={loadMorePosts}
            label="게시글 더보기"
          />
        )}
      </div>
    );
  };

  const renderComments = () => {
    if (myComments.length === 0) {
      return (
        <EmptyState
          message={
            debouncedKeyword
              ? "검색 조건에 맞는 댓글이 없어요."
              : "아직 작성한 댓글이 없어요."
          }
        />
      );
    }

    return (
      <div className="space-y-4">
        {myComments.map((comment, index) => (
          <div
            key={comment.postCommentId}
            className="bg-white rounded-[32px] p-6 shadow-sm border border-white hover:shadow-md transition-all active:scale-[0.98] cursor-pointer group relative overflow-hidden animate-in slide-in-from-bottom-4 duration-500 fill-mode-backwards"
            style={{ animationDelay: `${index * 50}ms` }}
            onClick={() => navigate(`/boards/${comment.postId}`)}
          >
            <div className="absolute top-0 left-10 w-8 h-1 bg-orange-100 rounded-full" />
            <div className="flex justify-between items-start gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-gray-700 leading-snug mb-3">
                  {comment.commentContent || "내용 없음"}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-orange-400 bg-orange-50 px-2 py-0.5 rounded-lg border border-orange-100/50">
                    댓글 남긴 글
                  </span>
                  <span className="text-[10px] font-bold text-gray-300 truncate">
                    {comment.title || "게시글 보기"}
                  </span>
                </div>
                <div className="mt-2 text-[10px] font-black text-[#95B48A] opacity-60 uppercase tracking-tighter">
                  {comment.createdAt?.split(" ")[0]}
                </div>
              </div>
              <div className="w-8 h-8 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-300 group-hover:bg-orange-100 group-hover:text-orange-400 transition-all">
                <ChevronRight size={18} strokeWidth={3} />
              </div>
            </div>
          </div>
        ))}

        {commentsNextCursor !== null && (
          <LoadMoreButton
            loading={isCommentsMoreLoading}
            onClick={loadMoreComments}
            label="댓글 더보기"
          />
        )}
      </div>
    );
  };

  const isActiveLoading = activeTab === "posts" ? isPostsLoading : isCommentsLoading;
  const isActiveListEmpty = activeTab === "posts" ? myPosts.length === 0 : myComments.length === 0;

  return (
    <div className="min-h-screen bg-[#F9F5F0] font-nanum max-w-[450px] mx-auto flex flex-col relative pb-10">
      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />

      <header className="p-5 bg-white/50 backdrop-blur-md h-[60px] flex items-center shrink-0 border-b border-[#EADFC8]/30 sticky top-0 z-50 relative">
        <button
          type="button"
          onClick={handleBack}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/50 transition-colors active:scale-90 z-10"
          aria-label="뒤로가기"
        >
          <ArrowLeft size={24} className="text-gray-500" strokeWidth={2.5} />
        </button>
        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-black text-[#50483d] tracking-tight pointer-events-none">
          나의 활동
        </h1>
        <div className="w-10 h-10" aria-hidden />
      </header>

      <div className="px-6 pt-5">
        <div className="h-12 rounded-2xl bg-white border border-[#EADFC8] shadow-sm px-4 flex items-center">
          <input
            type="text"
            value={keywordInput}
            onChange={(event) => setKeywordInput(event.target.value)}
            placeholder={
              activeTab === "posts"
                ? "작성한 글 제목 검색"
                : "댓글 단 글 제목 검색"
            }
            className="w-full bg-transparent outline-none text-sm text-[#50483d] placeholder:text-[#B7AC9A] font-bold"
          />
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <button
            onClick={() => setSort("latest")}
            className={`h-8 px-3 rounded-xl text-[11px] font-black transition-colors ${
              sort === "latest"
                ? "bg-[#95B48A] text-white"
                : "bg-white text-[#95B48A] border border-[#EADFC8]"
            }`}
          >
            최신순
          </button>
          <button
            onClick={() => setSort("oldest")}
            className={`h-8 px-3 rounded-xl text-[11px] font-black transition-colors ${
              sort === "oldest"
                ? "bg-[#95B48A] text-white"
                : "bg-white text-[#95B48A] border border-[#EADFC8]"
            }`}
          >
            오래된순
          </button>
        </div>
      </div>

      <div className="px-6 py-6 flex gap-3">
        <button
          onClick={() => setActiveTab("posts")}
          className={`flex-1 py-3 px-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === "posts"
              ? "bg-[#95B48A] text-white shadow-lg shadow-[#95B48A]/20 scale-105"
              : "bg-white text-gray-400 border border-white hover:bg-gray-50"
          }`}
        >
          <FileText size={16} strokeWidth={3} />
          작성한 글
        </button>
        <button
          onClick={() => setActiveTab("comments")}
          className={`flex-1 py-3 px-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 ${
            activeTab === "comments"
              ? "bg-[#95B48A] text-white shadow-lg shadow-[#95B48A]/20 scale-105"
              : "bg-white text-gray-400 border border-white hover:bg-gray-50"
          }`}
        >
          <MessageSquare size={16} strokeWidth={3} />
          작성한 댓글
        </button>
      </div>

      <div className="flex-1 px-6 overflow-y-auto animate-in fade-in duration-700">
        {isActiveLoading && isActiveListEmpty ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="w-10 h-10 border-4 border-[#95B48A]/20 border-t-[#95B48A] rounded-full animate-spin" />
            <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest opacity-60">
              활동 불러오는 중
            </p>
          </div>
        ) : activeTab === "posts" ? (
          renderPosts()
        ) : (
          renderComments()
        )}
      </div>
    </div>
  );
};

const LoadMoreButton = ({
  loading,
  onClick,
  label,
}: {
  loading: boolean;
  onClick: () => void;
  label: string;
}) => (
  <button
    onClick={onClick}
    disabled={loading}
    className="w-full h-12 rounded-2xl bg-white border border-[#EADFC8] text-[#95B48A] font-black text-sm shadow-sm hover:bg-[#F9F5F0] transition-colors disabled:opacity-60"
  >
    {loading ? "불러오는 중..." : label}
  </button>
);

const EmptyState = ({ message }: { message: string }) => (
  <div className="text-center py-24 flex flex-col items-center animate-in fade-in duration-1000">
    <div className="w-20 h-20 bg-white rounded-[32px] flex items-center justify-center text-[#EADFC8] shadow-sm border border-white mb-6">
      <Sparkles size={32} strokeWidth={1.5} />
    </div>
    <p className="text-[#50483d] font-black opacity-40">{message}</p>
    <p className="text-[11px] text-gray-400 mt-1 font-bold">
      따뜻한 소통을 시작해보세요!
    </p>
  </div>
);

export default MyCommunityPage;

