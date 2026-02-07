import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Heart, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useBoardStore } from "../../../entities/board/model/store";
import { boardApi } from "../../../shared/api/board";
import type { Post } from "../../../entities/board/model/store";
import Modal from "../../../shared/ui/Modal/Modal";
import Input from "../../../shared/ui/Input/Input";

const resolveLikedFromPost = (post: any): boolean | undefined => {
  const candidates = [
    post?.liked,
    post?.recommended,
    post?.isRecommended,
    post?.recommendationYn,
  ];

  for (const value of candidates) {
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
      if (value.toUpperCase() === "Y") return true;
      if (value.toUpperCase() === "N") return false;
    }
  }
  return undefined;
};

const toPostWithLikeState = (
  post: any,
  likedPostMap: Record<number, boolean>,
): Post => {
  const resolvedLiked = resolveLikedFromPost(post);
  return {
    ...post,
    liked:
      typeof resolvedLiked === "boolean"
        ? resolvedLiked
        : likedPostMap[post.postId],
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
      const response = await boardApi.getPosts(requestBoardId, {
        cursor: nextCursor,
        size: 20,
      });
      if (currentBoardIdRef.current !== requestBoardId) {
        return;
      }
      if (response.data.code === "SUCCESS") {
        const items = response.data.data.items || response.data.data;
        const cursor = response.data.data.nextCursor;
        const postsWithLiked = items.map((post: any) =>
          toPostWithLikeState(post, likedPostMap),
        );
        addPosts(postsWithLiked);
        setNextCursor(cursor);
      }
    } catch (error) {
      console.error("게시글 추가 조회 실패:", error);
    } finally {
      setIsMoreLoading(false);
    }
  }, [addPosts, currentBoardId, isInitialLoading, isMoreLoading, likedPostMap, nextCursor, setNextCursor]);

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
        if (
          requestId !== postListRequestSeqRef.current ||
          currentBoardIdRef.current !== requestBoardId
        ) {
          return;
        }
        if (response.data.code === "SUCCESS") {
          const items = response.data.data.items || response.data.data;
          const cursor = response.data.data.nextCursor;
          const postsWithLiked = items.map((post: any) =>
            toPostWithLikeState(post, likedPostMap),
          );
          setPosts(postsWithLiked);
          setNextCursor(cursor);
        }
      } catch (error) {
        if (
          requestId !== postListRequestSeqRef.current ||
          currentBoardIdRef.current !== requestBoardId
        ) {
          return;
        }
        console.error("게시글 초기 조회 실패:", error);
        setPosts([]);
        setNextCursor(null);
        showAlert("게시글을 불러오지 못했습니다.");
      } finally {
        if (
          requestId === postListRequestSeqRef.current &&
          currentBoardIdRef.current === requestBoardId
        ) {
          setIsInitialLoading(false);
        }
      }
    };
    void fetchInitialPosts();
  }, [currentBoardId, setPosts, setNextCursor]);

  useEffect(() => {
    // 게시판 전환 시 이전 검색 컨텍스트를 초기화해 혼동을 방지한다.
    setSearchQuery("");
    setSearchResults([]);
  }, [currentBoardId]);

  const handleCloseSearchModal = () => {
    setShowSearchModal(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleLikeToggle = async (e: React.MouseEvent, post: Post) => {
    e.stopPropagation();
    if (isActionLoading) return;
    setIsActionLoading(true);

    const isCurrentlyLiked =
      typeof post.liked === "boolean"
        ? post.liked
        : (likedPostMap[post.postId] ?? false);
    const nextLiked = !isCurrentlyLiked;
    const nextRecommendationCount = Math.max(
      0,
      post.recommendationCount + (nextLiked ? 1 : -1),
    );
    const optimisticPost = {
      ...post,
      liked: nextLiked,
      recommendationCount: nextRecommendationCount,
    };
    updatePostInList(optimisticPost);
    setLikedPost(post.postId, nextLiked);

    try {
      if (nextLiked) {
        await boardApi.recommendPost(post.postId);
      } else {
        await boardApi.cancelRecommendPost(post.postId);
      }
    } catch {
      updatePostInList({
        ...post,
        liked: isCurrentlyLiked,
        recommendationCount: post.recommendationCount,
      });
      setLikedPost(post.postId, isCurrentlyLiked);
      showAlert("좋아요 처리 중 오류가 발생했습니다.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleSearch = useCallback(async () => {
    const keyword = searchQuery.trim();
    if (!keyword) {
      setSearchResults([]);
      return;
    }
    if (!currentBoardId) {
      showAlert("게시판을 먼저 선택해주세요.");
      return;
    }

    setIsSearching(true);
    try {
      // 검색은 서버 페이징 API를 재사용하고, 키워드로 필터링된 결과를 받는다.
      const response = await boardApi.getPosts(currentBoardId, {
        size: 20,
        keyword,
      });
      if (response.data.code === "SUCCESS") {
        const items = response.data.data.items || [];
        const postsWithLiked = items.map((post: any) =>
          toPostWithLikeState(post, likedPostMap),
        );
        setSearchResults(postsWithLiked);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error("게시글 검색 실패:", error);
      showAlert("검색 중 오류가 발생했습니다.");
    } finally {
      setIsSearching(false);
    }
  }, [currentBoardId, likedPostMap, searchQuery]);

  return (
    <div
      className="bg-[#F9F5F0] min-h-[100dvh] font-nanum flex flex-col w-full max-w-[450px] mx-auto relative"
      style={{ paddingBottom: "calc(100px + var(--safe-area-bottom))" }}
    >
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      <header className="bg-white/80 backdrop-blur-md z-20 shrink-0 border-b border-[#EADFC8]/30 sticky top-0">
        <div className="flex items-center justify-between h-[60px] px-6 relative">
          <button
            type="button"
            onClick={() => navigate("/boards/create")}
            className="h-10 px-3 rounded-full bg-white border border-[#EADFC8] text-[#5D564E] flex items-center gap-1.5 shadow-sm hover:bg-[#F9F5F0] transition-colors"
            aria-label="글쓰기"
          >
            <Plus size={16} strokeWidth={2.8} />
            <span className="text-xs font-black tracking-tight">글쓰기</span>
          </button>
          <img src="/Logo_groo.png" alt="Groo" className="h-7 absolute left-1/2 -translate-x-1/2 opacity-80" />
          <button
            onClick={(event) => {
              event.currentTarget.blur();
              setShowSearchModal(true);
            }}
            className="w-10 h-10 flex items-center justify-center text-[#5D564E] hover:bg-white transition-colors rounded-full focus:outline-none focus-visible:outline-none active:bg-transparent"
            style={{ WebkitTapHighlightColor: "transparent" }}
          >
            <Search size={22} strokeWidth={2.5} />
          </button>
        </div>

        <nav 
          className="flex gap-2.5 px-6 py-4 overflow-x-auto scroll-smooth"
          style={{ 
            msOverflowStyle: 'none',  /* IE and Edge */
            scrollbarWidth: 'none',   /* Firefox */
          }}
        >
          {boards.map((board) => (
            <button
              key={board.boardId}
              className={`py-2.5 px-6 rounded-full text-sm font-black whitespace-nowrap transition-all duration-300 ${
                currentBoardId === board.boardId 
                  ? "bg-[#A3C68C] text-white shadow-lg shadow-[#A3C68C]/20 scale-105" 
                  : "bg-white/50 text-[#8B7E74] hover:bg-white hover:text-[#A3C68C] border border-white"
              }`}
              onClick={() => setCurrentBoardId(board.boardId)}
            >
              {board.boardName}
            </button>
          ))}
        </nav>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6 animate-in fade-in duration-700">
        {isInitialLoading && posts.length === 0 ? (
          <div className="text-center py-12 flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-[#A3C68C]/20 border-t-[#A3C68C] rounded-full animate-spin"></div>
            <p className="text-xs text-[#8B7E74] font-bold tracking-widest">게시글 불러오는 중</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-16 text-[#8B7E74] font-bold">
            {isBoardsLoading ? "게시판 정보를 불러오는 중입니다." : "아직 게시글이 없습니다."}
          </div>
        ) : (
          <div className="space-y-4">
          {posts.map((post, index) => (
            <div
              key={post.postId}
              ref={index === posts.length - 1 ? lastPostElementRef : null}
              className="bg-white rounded-[32px] p-6 shadow-sm border border-white hover:shadow-md transition-all active:scale-[0.98] cursor-pointer group relative overflow-hidden animate-in slide-in-from-bottom-4 duration-500 fill-mode-backwards"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => navigate(`/boards/${post.postId}`)}
            >
              {/* Deco Tag */}
              <div className="absolute top-0 left-8 w-8 h-1 bg-[#A3C68C]/10 rounded-full"></div>

              <div className="flex justify-between items-start gap-4">
                <div className="flex-1 min-w-0">
                  <h3 className="text-[17px] font-black text-[#5D564E] mb-3 truncate group-hover:text-[#A3C68C] transition-colors leading-tight">
                    {post.title}
                  </h3>
                  <div className="flex items-center gap-2.5 text-[11px] font-black text-[#8B7E74]">
                    <span className="text-[#A3C68C]">{post.nickname || "익명"}</span>
                    <span className="w-0.5 h-0.5 rounded-full bg-[#EADFC8]" />
                    <span>{formatCreatedAtLabel(post.createdAt)}</span>
                  </div>
                </div>
                <button
                  className={`flex flex-col items-center gap-1 p-2 rounded-2xl transition-all ${
                    post.liked ? "bg-[#FFF0E3] text-[#F4A261]" : "bg-gray-50 text-gray-300"
                  }`}
                  onClick={(e) => handleLikeToggle(e, post)}
                >
                  <Heart size={18} fill={post.liked ? "currentColor" : "none"} strokeWidth={2.5} />
                  <span className="text-[10px] font-black">{post.recommendationCount}</span>
                </button>
              </div>
            </div>
          ))}
          {isMoreLoading && (
            <div className="text-center py-12 flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-4 border-[#A3C68C]/20 border-t-[#A3C68C] rounded-full animate-spin"></div>
              <p className="text-xs text-[#8B7E74] font-bold tracking-widest">게시글 불러오는 중</p>
            </div>
          )}
        </div>
        )}
      </div>

      {/* 검색 모달 - 사용자 의도형 */}
      {typeof document !== "undefined" &&
        showSearchModal &&
        createPortal(
          <div
            className="fixed inset-0 bg-black/40 z-[1200] animate-in fade-in duration-200"
            onClick={handleCloseSearchModal}
          >
            <div className="h-full w-full flex justify-center items-start px-5" style={{ paddingTop: "calc(70px + var(--safe-area-top))" }}>
              <div
                className="bg-white w-full max-w-[360px] rounded-[22px] p-4 shadow-2xl flex flex-col max-h-[66vh] animate-in zoom-in-95 duration-200"
                onClick={(event) => event.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-base font-black text-[#50483d]">게시글 검색</h3>
                  <button
                    type="button"
                    onClick={handleCloseSearchModal}
                    className="p-2 -mr-2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X size={22} />
                  </button>
                </div>

                <div>
                  <Input
                    placeholder="궁금한 내용을 입력하세요"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        void handleSearch();
                      }
                    }}
                    className="bg-gray-50 border-none h-10 text-sm"
                    rightElement={
                      <button
                        onClick={() => {
                          void handleSearch();
                        }}
                        className="text-[#95B48A] font-bold px-2 hover:text-[#7A8A5D] transition-colors disabled:opacity-60"
                        disabled={isSearching}
                      >
                        {isSearching ? "검색중" : "검색"}
                      </button>
                    }
                  />
                </div>

                <div className="flex-1 overflow-y-auto mt-4 space-y-2.5 pr-1 custom-scrollbar">
                  {isSearching ? (
                    <div className="text-center py-10 text-sm text-gray-400 font-bold">
                      검색 결과를 불러오는 중...
                    </div>
                  ) : searchResults.length > 0 ? (
                    searchResults.map((post) => (
                      <div
                        key={post.postId}
                        className="p-3 bg-gray-50 rounded-xl cursor-pointer hover:bg-white border border-transparent hover:border-gray-100 transition-all shadow-sm active:scale-[0.98]"
                        onClick={() => {
                          navigate(`/boards/${post.postId}`);
                          handleCloseSearchModal();
                        }}
                      >
                        <div className="text-sm font-bold text-gray-800 mb-1 line-clamp-1">{post.title}</div>
                        <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold">
                          <span>{post.nickname || "익명"}</span>
                          <span className="w-0.5 h-0.5 rounded-full bg-gray-300" />
                          <span>{formatCreatedAtLabel(post.createdAt)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    searchQuery && (
                      <div className="text-center py-10">
                        <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-2.5">
                          <Search size={18} className="text-gray-300" />
                        </div>
                        <p className="text-gray-400 text-sm font-medium">검색 결과가 없습니다.</p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default BoardPage;

