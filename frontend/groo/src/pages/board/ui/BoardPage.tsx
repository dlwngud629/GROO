import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Heart, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useBoardStore } from "../../../entities/board/model/store";
import { useAuthStore } from "../../../entities/user/model/store";
import { boardApi } from "../../../shared/api/board";
import type { Post } from "../../../entities/board/model/store";
import Modal from "../../../shared/ui/Modal/Modal";
import Input from "../../../shared/ui/Input/Input";

const resolveLikedFromPost = (post: any): boolean | undefined => {
  const candidates = [post?.liked, post?.recommended, post?.isRecommended, post?.recommendationYn];
  for (const value of candidates) {
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
      if (value.toUpperCase() === "Y") return true;
      if (value.toUpperCase() === "N") return false;
    }
  }
  return undefined;
};

const toPostWithLikeState = (post: any, likedPostMap: Record<number, boolean>): Post => {
  const resolvedLiked = resolveLikedFromPost(post);
  return {
    ...post,
    liked: typeof resolvedLiked === "boolean" ? resolvedLiked : likedPostMap[post.postId],
  };
};

const formatCreatedAtLabel = (createdAt?: string): string => {
  if (!createdAt) return "-";
  const [date, time] = createdAt.split(" ");
  if (!time) return date;
  return `${date} ${time.slice(0, 5)}`;
};

const BoardPage = () => {
  const navigate = useNavigate();
  const isNightMode = useAuthStore((state) => state.isNightMode);
  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [isMoreLoading, setIsMoreLoading] = useState(false);
  const [isBoardsLoading, setIsBoardsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);
  const currentBoardIdRef = useRef<number | null>(null);
  const postListRequestSeqRef = useRef(0);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Post[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

  const showAlert = (message: string) => {
    setModalMessage(message);
    setIsModalOpen(true);
  };

  const {
    boards,
    setBoards,
    posts,
    setPosts,
    addPosts,
    currentBoardId,
    setCurrentBoardId,
    nextCursor,
    setNextCursor,
    likedPostMap,
    setLikedPost,
    updatePostInList,
  } = useBoardStore();

  useEffect(() => {
    currentBoardIdRef.current = currentBoardId;
  }, [currentBoardId]);

  const fetchMorePosts = useCallback(async () => {
    if (!currentBoardId || nextCursor === null || isMoreLoading || isInitialLoading) return;
    setIsMoreLoading(true);
    const requestBoardId = currentBoardId;
    try {
      const response = await boardApi.getPosts(requestBoardId, { cursor: nextCursor, size: 20 });
      if (currentBoardIdRef.current !== requestBoardId) return;
      if (response.data.code === "SUCCESS") {
        const items = response.data.data.items || response.data.data;
        const cursor = response.data.data.nextCursor;
        const postsWithLiked = items.map((post: any) => toPostWithLikeState(post, likedPostMap));
        
        // 전체 목록을 합친 후 "인기글"인 경우 재정렬
        const currentBoard = boards.find(b => b.boardId === requestBoardId);
        if (currentBoard?.boardName === "인기글") {
          const allPosts = [...posts, ...postsWithLiked].sort((a, b) => b.recommendationCount - a.recommendationCount);
          setPosts(allPosts);
        } else {
          addPosts(postsWithLiked);
        }
        
        setNextCursor(cursor);
      }
    } catch (error) {
      console.error("게시글 추가 조회 실패:", error);
    } finally {
      setIsMoreLoading(false);
    }
  }, [addPosts, currentBoardId, isInitialLoading, isMoreLoading, likedPostMap, nextCursor, setNextCursor, boards, posts, setPosts]);

  const lastPostElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isInitialLoading || isMoreLoading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && nextCursor !== null) {
          void fetchMorePosts();
        }
      });
      if (node) observer.current.observe(node);
    },
    [fetchMorePosts, isInitialLoading, isMoreLoading, nextCursor],
  );

  useEffect(() => {
    const fetchBoards = async () => {
      setIsBoardsLoading(true);
      try {
        const response = await boardApi.getBoards();
        if (response.data.code === "SUCCESS") {
          const boardList = response.data.data.items;
          setBoards(boardList);
          if (boardList.length > 0 && !currentBoardId) {
            setCurrentBoardId(boardList[0].boardId);
          }
        }
      } catch (error) {
        console.error("Failed to fetch boards:", error);
        showAlert("게시판 목록을 불러오지 못했습니다.");
      } finally {
        setIsBoardsLoading(false);
      }
    };
    void fetchBoards();
  }, [setBoards, setCurrentBoardId]);

  useEffect(() => {
    if (!currentBoardId) return;
    const fetchInitialPosts = async () => {
      const requestId = ++postListRequestSeqRef.current;
      const requestBoardId = currentBoardId;
      setIsInitialLoading(true);
      try {
        const response = await boardApi.getPosts(requestBoardId);
        if (requestId !== postListRequestSeqRef.current || currentBoardIdRef.current !== requestBoardId) return;
        if (response.data.code === "SUCCESS") {
          const items = response.data.data.items || response.data.data;
          const cursor = response.data.data.nextCursor;
          let postsWithLiked = items.map((post: any) => toPostWithLikeState(post, likedPostMap));
          
          // "인기글" 게시판인 경우 좋아요 순으로 정렬
          const currentBoard = boards.find(b => b.boardId === requestBoardId);
          if (currentBoard?.boardName === "인기글") {
            postsWithLiked = [...postsWithLiked].sort((a, b) => b.recommendationCount - a.recommendationCount);
          }

          setPosts(postsWithLiked);
          setNextCursor(cursor);
        }
      } catch (error) {
        if (requestId !== postListRequestSeqRef.current || currentBoardIdRef.current !== requestBoardId) return;
        setPosts([]);
        setNextCursor(null);
        showAlert("게시글을 불러오지 못했습니다.");
      } finally {
        if (requestId === postListRequestSeqRef.current && currentBoardIdRef.current === requestBoardId) {
          setIsInitialLoading(false);
        }
      }
    };
    void fetchInitialPosts();
  }, [currentBoardId, setPosts, setNextCursor, boards, likedPostMap]);

  const handleCloseSearchModal = () => {
    setShowSearchModal(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleLikeToggle = async (e: React.MouseEvent, post: Post) => {
    e.stopPropagation(); // Prevent detail navigation
    if (isActionLoading) return;
    setIsActionLoading(true);
    const isCurrentlyLiked = typeof post.liked === "boolean" ? post.liked : (likedPostMap[post.postId] ?? false);
    const nextLiked = !isCurrentlyLiked;
    const nextRecommendationCount = Math.max(0, post.recommendationCount + (nextLiked ? 1 : -1));
    const optimisticPost = { ...post, liked: nextLiked, recommendationCount: nextRecommendationCount };
    updatePostInList(optimisticPost);
    setLikedPost(post.postId, nextLiked);
    try {
      if (nextLiked) await boardApi.recommendPost(post.postId);
      else await boardApi.cancelRecommendPost(post.postId);
    } catch {
      updatePostInList({ ...post, liked: isCurrentlyLiked, recommendationCount: post.recommendationCount });
      setLikedPost(post.postId, isCurrentlyLiked);
      showAlert("좋아요 처리 중 오류가 발생했습니다.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSearch = useCallback(async () => {
    const keyword = searchQuery.trim();
    if (!keyword) return;
    if (!currentBoardId) { showAlert("게시판을 먼저 선택해주세요."); return; }
    setIsSearching(true);
    try {
      const response = await boardApi.getPosts(currentBoardId, { size: 20, keyword });
      if (response.data.code === "SUCCESS") {
        const items = response.data.data.items || [];
        const postsWithLiked = items.map((post: any) => toPostWithLikeState(post, likedPostMap));
        setSearchResults(postsWithLiked);
      }
    } catch (error) {
      showAlert("검색 중 오류가 발생했습니다.");
    } finally {
      setIsSearching(false);
    }
  }, [currentBoardId, likedPostMap, searchQuery]);

  return (
    <div className={`min-h-[100dvh] font-nanum flex flex-col w-full max-w-[450px] mx-auto relative transition-colors duration-700 ${isNightMode ? "bg-transparent text-white" : "bg-[#F9F5F0] text-[#5D564E]"}`}>
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      <header 
        className={`backdrop-blur-md z-20 shrink-0 border-b sticky top-0 transition-colors duration-500 ${isNightMode ? "bg-[#0F172A]/50 border-white/10" : "bg-white/50 border-[#EADFC8]/30"}`}
        style={{ 
          height: "calc(60px + var(--safe-area-top))",
          paddingTop: "var(--safe-area-top)"
        }}
      >
        <div className="flex items-center justify-between h-[60px] px-6 relative">
          <button
            onClick={() => navigate("/boards/create")}
            className={`h-8 px-3 rounded-full border flex items-center gap-1.5 transition-all active:scale-95 ${
              isNightMode ? "bg-white/10 text-white border-white/20 hover:bg-white/20" : "bg-white border-[#E6F5EB] text-[#A3C68C] hover:bg-[#E6F5EB] shadow-sm"
            }`}
          >
            <Plus size={14} strokeWidth={3} />
            <span className="text-[10px] font-black">글쓰기</span>
          </button>
          <img src="/Logo_groo.png" alt="Groo" className="h-7 absolute left-1/2 -translate-x-1/2 opacity-90 object-contain" />
          <button
            onClick={() => setShowSearchModal(true)}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${isNightMode ? "text-white/60 hover:bg-white/10" : "text-[#5D564E] hover:bg-white"}`}
          >
            <Search size={22} strokeWidth={2.5} />
          </button>
        </div>

        <nav className="flex gap-2.5 px-6 py-4 overflow-x-auto scrollbar-hide">
          {boards.map((board) => (
            <button
              key={board.boardId}
              className={`py-2 px-5 rounded-full text-xs font-black whitespace-nowrap transition-all ${
                currentBoardId === board.boardId 
                  ? isNightMode ? "bg-white text-[#0F172A] scale-105" : "bg-[#A3C68C] text-white shadow-md scale-105"
                  : isNightMode ? "bg-white/5 text-white/40 border border-white/10" : "bg-white/60 text-[#8B7E74] border border-white"
              }`}
              onClick={() => setCurrentBoardId(board.boardId)}
            >
              {board.boardName}
            </button>
          ))}
        </nav>
      </header>

      <div className="flex-1 px-6 py-6 animate-in fade-in duration-700">
        {isInitialLoading && posts.length === 0 ? (
          <div className="text-center py-20 flex flex-col items-center gap-3">
            <div className={`w-8 h-8 border-4 rounded-full animate-spin ${isNightMode ? "border-white/10 border-t-white" : "border-[#A3C68C]/20 border-t-[#A3C68C]"}`} />
            <p className={`text-xs font-bold tracking-widest ${isNightMode ? "text-white/30" : "text-[#8B7E74]"}`}>불러오는 중</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post, index) => (
              <div
                key={post.postId}
                ref={index === posts.length - 1 ? lastPostElementRef : null}
                className={`rounded-[26px] p-6 border transition-all active:scale-[0.98] cursor-pointer group relative overflow-hidden animate-in slide-in-from-bottom-2 duration-500 fill-mode-backwards ${
                  isNightMode ? "bg-white/5 border-white/10 backdrop-blur-md" : "bg-white border-white shadow-sm hover:shadow-md"
                }`}
                style={{ animationDelay: `${index * 30}ms` }}
                onClick={() => navigate(`/boards/${post.postId}`)}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className={`text-[17px] font-black mb-3 truncate transition-colors leading-tight ${isNightMode ? "text-white group-hover:text-[#A3C68C]" : "text-[#5D564E] group-hover:text-[#A3C68C]"}`}>
                      {post.title}
                    </h3>
                    <div className={`flex items-center gap-2.5 text-[11px] font-black ${isNightMode ? "text-white/40" : "text-[#8B7E74]"}`}>
                      <span className={isNightMode ? "text-[#A3C68C]" : "text-[#A3C68C]"}>{post.nickname || "익명"}</span>
                      <span className={`w-0.5 h-0.5 rounded-full ${isNightMode ? "bg-white/20" : "bg-[#EADFC8]"}`} />
                      <span>{formatCreatedAtLabel(post.createdAt)}</span>
                    </div>
                  </div>
                  <button
                    className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all ${
                      post.liked
                        ? isNightMode ? "bg-[#FFF0E3] text-[#B7773E]" : "bg-[#FFF0E3] text-[#F4A261]"
                        : isNightMode ? "bg-white/10 text-white/20" : "bg-gray-50 text-gray-300"
                    }`}
                    onClick={(e) => handleLikeToggle(e, post)}
                  >
                    <Heart size={18} fill={post.liked ? "currentColor" : "none"} strokeWidth={2.5} />
                    <span className="text-[10px] font-black">{post.recommendationCount}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showSearchModal && createPortal(
        <div className={`fixed inset-0 z-[1200] animate-in fade-in duration-200 ${isNightMode ? "bg-black/60" : "bg-black/40"}`} onClick={handleCloseSearchModal}>
          <div className="h-full w-full flex justify-center items-start px-5 pt-20" onClick={(e) => e.stopPropagation()}>
            <div className={`w-full max-w-[360px] rounded-[32px] p-6 shadow-2xl flex flex-col max-h-[70vh] animate-in zoom-in-95 duration-200 ${isNightMode ? "bg-[#1E293B] border border-white/10" : "bg-white"}`}>
              <div className="flex justify-between items-center mb-6">
                <h3 className={`text-lg font-black ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>게시글 검색</h3>
                <button onClick={handleCloseSearchModal} className={`p-2 rounded-full ${isNightMode ? "text-white/40 hover:bg-white/10" : "text-gray-400"}`}><X size={24} /></button>
              </div>
              <Input
                placeholder="검색어를 입력하세요"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && void handleSearch()}
                className={`transition-all ${isNightMode ? "!bg-white/5 !text-white !border-white/10" : ""}`}
                rightElement={<button onClick={() => void handleSearch()} className={`font-black px-3 ${isNightMode ? "text-[#A3C68C]" : "text-[#A3C68C]"}`}>검색</button>}
              />
              <div className="flex-1 overflow-y-auto mt-6 space-y-3 custom-scrollbar">
                {searchResults.map((post) => (
                  <div key={post.postId} className={`p-4 rounded-2xl cursor-pointer transition-all ${isNightMode ? "bg-white/5 hover:bg-white/10" : "bg-gray-50 hover:bg-white shadow-sm"}`} onClick={() => { navigate(`/boards/${post.postId}`); handleCloseSearchModal(); }}>
                    <div className={`text-sm font-black mb-1 line-clamp-1 ${isNightMode ? "text-white" : "text-[#5D564E]"}`}>{post.title}</div>
                    <div className="text-[10px] font-bold opacity-40">{post.nickname} · {formatCreatedAtLabel(post.createdAt)}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default BoardPage;
