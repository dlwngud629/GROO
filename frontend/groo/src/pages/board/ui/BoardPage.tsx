import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useBoardStore } from "../../../entities/board/model/store";
import { boardApi } from "../../../shared/api/board";
import type { Post } from "../../../entities/board/model/store";

const BoardPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"all" | "popular">("all");
  const [isLoading, setIsLoading] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);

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
          setPosts(items);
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
        addPosts(items);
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
      alert("좋아요 처리 중 오류가 발생했습니다.");
    }
  };

  return (
    <div className="bg-white h-screen font-['NanumSquareNeo',sans-serif] relative flex flex-col overflow-hidden w-full max-w-[450px] mx-auto">
      {/* 상단 고정 영역 */}
      <div className="bg-white z-10 flex-shrink-0 sticky top-0">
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
            className="w-[35px] h-[35px] rounded-full bg-[#50483D] flex items-center justify-center cursor-pointer"
            onClick={() => navigate("/boards/search")}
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
              className={`py-2 px-4 rounded-[20px] text-sm whitespace-nowrap cursor-pointer transition-all duration-200 ${currentBoardId === board.boardId ? "bg-[#50483D] text-white" : "bg-[#F5F5F5] text-[#666666]"}`}
              onClick={() => setCurrentBoardId(board.boardId)}
            >
              {board.boardName}
            </div>
          ))}
        </div>

        {/* 기존 전체글/인기글 탭 영역 */}
        <div className="flex items-center justify-between px-5 pb-[10px]">
          <div className="flex gap-5">
            <span
              className={`text-lg cursor-pointer ${activeTab === "all" ? "text-[#50483D] font-bold" : "text-[#999999] font-normal"}`}
              onClick={() => setActiveTab("all")}
            >
              전체글
            </span>
            <span
              className={`text-lg cursor-pointer ${activeTab === "popular" ? "text-[#50483D] font-bold" : "text-[#999999] font-normal"}`}
              onClick={() => setActiveTab("popular")}
            >
              인기글
            </span>
          </div>
          <div className="cursor-pointer">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#CCCCCC"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="4" y1="21" x2="4" y2="14"></line>
              <line x1="4" y1="10" x2="4" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12" y2="3"></line>
              <line x1="20" y1="21" x2="20" y2="16"></line>
              <line x1="20" y1="12" x2="20" y2="3"></line>
              <line x1="1" y1="14" x2="7" y2="14"></line>
              <line x1="9" y1="8" x2="15" y2="8"></line>
              <line x1="17" y1="16" x2="23" y2="16"></line>
            </svg>
          </div>
        </div>

        <div className="h-px bg-[#50483D] mx-5"></div>
      </div>

      {/* 스크롤 가능한 게시글 리스트 영역 */}
      <div className="flex-1 overflow-y-auto pb-[100px]">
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
                  사용자 ID: {post.memberId}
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
                  fill={post.liked ? "#50483D" : "none"}
                  stroke="#50483D"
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
        className="fixed bottom-[100px] right-5 w-14 h-14 rounded-[28px] bg-[#50483D] flex items-center justify-center shadow-[0_4px_12px_rgba(0,0,0,0.2)] cursor-pointer z-[100]"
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
    </div>
  );
};

export default BoardPage;
