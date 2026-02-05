import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useBoardStore } from "../../../entities/board/model/store";
import { boardApi } from "../../../shared/api/board";
import type { Post } from "../../../entities/board/model/store";
import Modal from "../../../shared/ui/Modal/Modal";

const BoardPage = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Post[]>([]);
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
    updatePostInList,
  } = useBoardStore();

  // 마지막 요소 감시를 위한 ref 콜백
  const lastPostElementRef = useCallback(
    (node: HTMLDivElement) => {
      if (isLoading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && nextCursor !== null) {
          fetchMorePosts();
        }
      });

      if (node) observer.current.observe(node);
    },
    [isLoading, nextCursor],
  );

  // 게시판 목록 조회
  useEffect(() => {
    const fetchBoards = async () => {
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
      }
    };
    fetchBoards();
  }, [setBoards, setCurrentBoardId, currentBoardId]);

  // 첫 페이지 로드
  useEffect(() => {
    if (!currentBoardId) return;

    const fetchInitialPosts = async () => {
      setIsLoading(true);
      try {
        const response = await boardApi.getPosts(currentBoardId);
        if (response.data.code === "SUCCESS") {
          const items = response.data.data.items || response.data.data;
          const cursor = response.data.data.nextCursor;

          // 각 게시글의 추천 여부 확인
          const postsWithLiked = await Promise.all(
            items.map(async (post: any) => {
              try {
                const likedRes = await boardApi.checkRecommendation(
                  post.postId,
                );
                const isRecommended = likedRes.data?.data?.recommended || false;
                return {
                  ...post,
                  liked: isRecommended,
                };
              } catch (error) {
                console.error(
                  `Failed to check recommendation for post ${post.postId}:`,
                  error,
                );
                return { ...post, liked: false };
              }
            }),
          );

          setPosts(postsWithLiked);
          setNextCursor(cursor);
        }
      } catch (error) {
        console.error("Failed to fetch initial posts:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialPosts();
  }, [currentBoardId, setPosts, setNextCursor]);

  // 추가 데이터 로드 (무한 스크롤)
  const fetchMorePosts = async () => {
    if (!currentBoardId || nextCursor === null || isLoading) return;

    setIsLoading(true);
    try {
      const response = await boardApi.getPosts(currentBoardId, nextCursor);
      if (response.data.code === "SUCCESS") {
        const items = response.data.data.items || response.data.data;
        const cursor = response.data.data.nextCursor;

        // 각 게시글의 추천 여부 확인
        const postsWithLiked = await Promise.all(
          items.map(async (post: any) => {
            try {
              const likedRes = await boardApi.checkRecommendation(post.postId);
              const isRecommended = likedRes.data?.data?.recommended || false;
              return {
                ...post,
                liked: isRecommended,
              };
            } catch (error) {
              console.error(
                `Failed to check recommendation for post ${post.postId}:`,
                error,
              );
              return { ...post, liked: false };
            }
          }),
        );

        addPosts(postsWithLiked);
        setNextCursor(cursor);
      }
    } catch (error) {
      console.error("Failed to fetch more posts:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // 좋아요 토글 핸들러
  const handleLikeToggle = async (e: React.MouseEvent, post: Post) => {
    e.stopPropagation(); // 게시글 클릭 이벤트 방지

    const isCurrentlyLiked = post.liked || false;

    try {
      if (isCurrentlyLiked) {
        // 좋아요 취소
        await boardApi.cancelRecommendPost(post.postId);
        updatePostInList({
          ...post,
          liked: false,
          recommendationCount: post.recommendationCount - 1,
        });
      } else {
        // 좋아요 등록
        await boardApi.recommendPost(post.postId);
        updatePostInList({
          ...post,
          liked: true,
          recommendationCount: post.recommendationCount + 1,
        });
      }
    } catch (error) {
      console.error("Failed to toggle like:", error);
      showAlert("좋아요 처리 중 오류가 발생했습니다.");
    }
  };

  // 검색 기능
  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const filtered = posts.filter(
      (post) =>
        post.title.toLowerCase().includes(query) ||
        (post.content && post.content.toLowerCase().includes(query)),
    );
    setSearchResults(filtered);
  };

  const openSearchModal = () => {
    setShowSearchModal(true);
    setSearchQuery("");
    setSearchResults([]);
  };

  const closeSearchModal = () => {
    setShowSearchModal(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  return (
    <div className="bg-white h-screen font-['NanumBarunGothic',sans-serif] flex flex-col overflow-hidden w-full max-w-[450px] mx-auto fixed inset-0">
      {/* 상단 고정 영역 */}
      <div className="bg-white z-10 flex-shrink-0">
        {/* 상단 헤더 */}
        <div className="flex items-center justify-between mt-5 mb-10 h-[50px] px-5 relative">
          <div className="w-[35px]"></div>{" "}
          {/* 왼쪽 여백용 (검색버튼 크기와 완벽히 맞춤) */}
          <img
            src="/Logo_groo.png"
            alt="Groo"
            className="h-[35px] object-contain block absolute left-1/2 -translate-x-1/2"
          />
          <div
            className="w-[35px] h-[35px] rounded-full bg-[#52C41A] flex items-center justify-center cursor-pointer"
            onClick={openSearchModal}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
        </div>

        {/* 게시판 카테고리 탭 영역 (API 데이터 기반) */}
        <div className="flex gap-[10px] px-5 mb-5 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {boards.map((board) => (
            <div
              key={board.boardId}
              className={`py-2 px-4 rounded-[20px] text-sm whitespace-nowrap cursor-pointer transition-all duration-200 flex-shrink-0 min-w-fit ${currentBoardId === board.boardId ? "bg-[#52C41A] text-white" : "bg-[#F5F5F5] text-[#666666]"}`}
              onClick={() => setCurrentBoardId(board.boardId)}
            >
              {board.boardName}
            </div>
          ))}
        </div>
      </div>

      {/* 스크롤 가능한 게시글 리스트 영역 */}
      <div className="flex-1 overflow-y-auto pb-[100px] min-h-0">
        <div className="py-[10px] px-5">
          {posts.map((post, index) => (
            <div
              key={post.postId}
              ref={index === posts.length - 1 ? lastPostElementRef : null}
              className="flex justify-between items-center py-5 border-b border-[#F0F0F0] cursor-pointer"
              onClick={() => navigate(`/boards/${post.postId}`)}
            >
              <div className="flex-1">
                <div className="text-lg font-bold mb-2 text-black">
                  {post.title}
                </div>
                <div className="text-sm text-[#CCCCCC] mb-1">
                  {(post as any).nickname || `사용자 ${post.memberId}`}
                </div>
                <div className="text-sm text-[#CCCCCC]">{post.createdAt}</div>
              </div>
              <div
                className="flex flex-col items-center gap-1 ml-[15px] cursor-pointer"
                onClick={(e) => handleLikeToggle(e, post)}
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill={post.liked ? "#FF6B6B" : "none"}
                  stroke="#FF6B6B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="cursor-pointer"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span className="text-xs text-[#999999]">
                  {post.recommendationCount}
                </span>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="text-center py-5 text-[#999]">로딩 중...</div>
          )}
        </div>
      </div>

      {/* 글쓰기 플로팅 버튼 */}
      <div
        className="fixed bottom-[100px] right-5 w-14 h-14 rounded-[28px] bg-[#52C41A] flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.2)] cursor-pointer z-[100]"
        onClick={() => navigate("/boards/create")}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </div>

      {/* 검색 모달 */}
      {showSearchModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white w-full max-w-[400px] rounded-2xl p-5 max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">게시글 검색</h3>
              <button onClick={closeSearchModal}>
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#000"
                  strokeWidth="2"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                placeholder="제목 또는 내용을 검색하세요"
                className="flex-1 min-w-0 px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-[#52C41A]"
              />
              <button
                onClick={handleSearch}
                className="flex-shrink-0 px-6 py-2 bg-[#52C41A] text-white rounded-lg font-medium whitespace-nowrap"
              >
                검색
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {searchResults.length > 0 ? (
                <div className="space-y-3">
                  {searchResults.map((post) => (
                    <div
                      key={post.postId}
                      className="p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50"
                      onClick={() => {
                        navigate(`/boards/${post.postId}`);
                        closeSearchModal();
                      }}
                    >
                      <div className="text-base font-bold mb-2">
                        {post.title}
                      </div>
                      <div className="text-sm text-gray-500 mb-1">
                        {(post as any).nickname || `사용자 ${post.memberId}`}
                      </div>
                      <div className="text-sm text-gray-400">
                        {post.createdAt}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                searchQuery && (
                  <div className="text-center text-gray-500 py-10">
                    검색 결과가 없습니다.
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default BoardPage;
