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
    <div style={styles.container}>
      {/* 상단 고정 영역 */}
      <div style={styles.fixedHeader}>
        {/* 상단 헤더 */}
        <div style={styles.header}>
          <div style={{ width: "35px" }}></div>{" "}
          {/* 왼쪽 여백용 (검색버튼 크기와 완벽히 맞춤) */}
          <img src="/Logo_groo.png" alt="Groo" style={styles.logoImg} />
          <div
            style={styles.searchBtn}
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
        <div style={styles.boardTabSection}>
          {boards.map((board) => (
            <div
              key={board.boardId}
              style={{
                ...styles.boardTabItem,
                backgroundColor:
                  currentBoardId === board.boardId ? "#50483D" : "#F5F5F5",
                color: currentBoardId === board.boardId ? "#FFFFFF" : "#666666",
              }}
              onClick={() => setCurrentBoardId(board.boardId)}
            >
              {board.boardName}
            </div>
          ))}
        </div>

        {/* 기존 전체글/인기글 탭 영역 */}
        <div style={styles.tabSection}>
          <div style={styles.tabWrapper}>
            <span
              style={{
                ...styles.tabItem,
                color: activeTab === "all" ? "#50483D" : "#999999",
                fontWeight: activeTab === "all" ? "bold" : "normal",
              }}
              onClick={() => setActiveTab("all")}
            >
              전체글
            </span>
            <span
              style={{
                ...styles.tabItem,
                color: activeTab === "popular" ? "#50483D" : "#999999",
                fontWeight: activeTab === "popular" ? "bold" : "normal",
              }}
              onClick={() => setActiveTab("popular")}
            >
              인기글
            </span>
          </div>
          <div style={styles.filterIcon}>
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

        <div style={styles.divider}></div>
      </div>

      {/* 스크롤 가능한 게시글 리스트 영역 */}
      <div style={styles.scrollContent}>
        <div style={styles.postList}>
          {posts.map((post, index) => (
            <div
              key={post.postId}
              ref={index === posts.length - 1 ? lastPostElementRef : null}
              style={styles.postItem}
              onClick={() => navigate(`/boards/${post.postId}`)}
            >
              <div style={styles.postContent}>
                <div style={styles.postTitle}>{post.title}</div>
                <div style={styles.postMeta}>사용자 ID: {post.memberId}</div>
                <div style={styles.postSubMeta}>{post.createdAt}</div>
              </div>
              <div
                style={styles.likeSection}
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
                  style={{ cursor: "pointer" }}
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span style={styles.likeCount}>{post.recommendationCount}</span>
              </div>
            </div>
          ))}
          {isLoading && (
            <div
              style={{ textAlign: "center", padding: "20px", color: "#999" }}
            >
              로딩 중...
            </div>
          )}
        </div>
      </div>

      {/* 글쓰기 플로팅 버튼 */}
      <div style={styles.fab} onClick={() => navigate("/boards/create")}>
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

const styles = {
  container: {
    backgroundColor: "#FFFFFF",
    height: "100vh",
    fontFamily: "'NanumSquareNeo', sans-serif",
    position: "relative" as const,
    display: "flex",
    flexDirection: "column" as const,
    overflow: "hidden",
    width: "100%",
    maxWidth: "450px", // 최대 너비 고정
    margin: "0 auto", // 중앙 정렬
  },
  fixedHeader: {
    backgroundColor: "#FFFFFF",
    zIndex: 10,
    flexShrink: 0,
    position: "sticky" as const,
    top: 0,
  },
  scrollContent: {
    flex: 1,
    overflowY: "auto" as const,
    paddingBottom: "100px", // BottomNav 높이 고려
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "10px",
    marginBottom: "40px",
    height: "50px",
    padding: "0 20px",
    position: "relative" as const,
  },
  logoImg: {
    height: "35px",
    objectFit: "contain" as const,
    display: "block",
    position: "absolute" as const,
    left: "50%",
    transform: "translateX(-50%)",
  },
  boardTabSection: {
    display: "flex",
    gap: "10px",
    padding: "0 20px",
    marginBottom: "20px",
    overflowX: "auto" as const,
    msOverflowStyle: "none" as const,
    scrollbarWidth: "none" as const,
  },
  boardTabItem: {
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "14px",
    whiteSpace: "nowrap" as const,
    cursor: "pointer",
    transition: "all 0.2s",
  },
  searchBtn: {
    width: "35px",
    height: "35px",
    borderRadius: "50%",
    backgroundColor: "#50483D",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  tabSection: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 20px 10px 20px",
  },
  tabWrapper: {
    display: "flex",
    gap: "20px",
  },
  tabItem: {
    fontSize: "18px",
    cursor: "pointer",
  },
  filterIcon: {
    cursor: "pointer",
  },
  divider: {
    height: "1px",
    backgroundColor: "#50483D",
    margin: "0 20px",
  },
  postList: {
    padding: "10px 20px",
  },
  postItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 0",
    borderBottom: "1px solid #F0F0F0",
    cursor: "pointer",
  },
  postContent: {
    flex: 1,
  },
  postTitle: {
    fontSize: "18px",
    fontWeight: "bold" as const,
    marginBottom: "8px",
    color: "#000000",
  },
  postMeta: {
    fontSize: "14px",
    color: "#CCCCCC",
    marginBottom: "4px",
  },
  postSubMeta: {
    fontSize: "14px",
    color: "#CCCCCC",
  },
  likeSection: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    gap: "4px",
    marginLeft: "15px",
    cursor: "pointer",
  },
  likeCount: {
    fontSize: "12px",
    color: "#999999",
  },
  fab: {
    position: "fixed" as const,
    bottom: "100px", // BottomNav 높이 위로 배치
    right: "20px",
    width: "56px",
    height: "56px",
    borderRadius: "28px",
    backgroundColor: "#50483D",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
    cursor: "pointer",
    zIndex: 100,
  },
};

export default BoardPage;
