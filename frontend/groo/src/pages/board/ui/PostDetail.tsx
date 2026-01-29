import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { boardApi } from "../../../shared/api/board";

interface PostDetail {
  postId: number;
  boardId: number;
  title: string;
  memberId: number;
  createdAt: string;
  recommendationCount: number;
  content: string;
  lastEditedAt: string;
}

interface Comment {
  postCommentId: number;
  memberId: number;
  content: string;
  createdAt: string;
  recommendationCount: number;
  parentId: number | null;
}

const PostDetail = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!postId) return;
      setIsLoading(true);
      try {
        const [postRes, commentRes] = await Promise.all([
          boardApi.getPostDetail(Number(postId)),
          boardApi.getComments(Number(postId))
        ]);

        if (postRes.data.code === "SUCCESS") {
          setPost(postRes.data.data);
        }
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

  if (isLoading) return <div style={styles.loading}>로딩 중...</div>;
  if (!post) return <div style={styles.loading}>게시글을 찾을 수 없습니다.</div>;

  return (
    <div style={styles.container}>
      {/* 상단 헤더 */}
      <div style={styles.header}>
        <div style={styles.backBtn} onClick={() => navigate(-1)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </div>
        <div style={styles.moreBtn}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="1"></circle>
            <circle cx="12" cy="5" r="1"></circle>
            <circle cx="12" cy="19" r="1"></circle>
          </svg>
        </div>
      </div>

      <div style={styles.contentArea}>
        {/* 제목 및 작성자 정보 */}
        <h1 style={styles.title}>{post.title}</h1>
        <div style={styles.authorSection}>
          <div style={styles.profileImage}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#CCC" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <circle cx="8.5" cy="8.5" r="1.5"></circle>
              <polyline points="21 15 16 10 5 21"></polyline>
            </svg>
          </div>
          <div style={styles.authorInfo}>
            <div style={styles.metaTop}>
              <span style={styles.date}>{post.createdAt.split(' ')[0]}</span>
              <span style={styles.views}>조회 107</span>
            </div>
            <div style={styles.authorName}>{post.memberId === 3 ? "24개월 맘" : `사용자 ${post.memberId}`}</div>
          </div>
        </div>

        {/* 본문 내용 */}
        <div style={styles.content}>
          {post.content}
        </div>

        {/* 댓글 영역 */}
        <div style={styles.commentSection}>
          {comments.map((comment) => (
            <div key={comment.postCommentId} style={styles.commentItem}>
              <div style={styles.profileImageSmall}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#CCC" strokeWidth="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              </div>
              <div style={styles.commentContent}>
                <div style={styles.commentMeta}>
                  <span style={styles.commentAuthor}>사용자 {comment.memberId}</span>
                  <span style={styles.commentDate}>{comment.createdAt.split(' ')[0]}</span>
                </div>
                <div style={styles.commentText}>{comment.content}</div>
                <div style={styles.replyBtn}>답글 N개 &gt;</div>
              </div>
              <div style={styles.commentLike}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span style={styles.commentLikeCount}>{comment.recommendationCount}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 하단 고정 바 */}
      <div style={styles.bottomBar}>
        <div style={styles.likeBtn}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
          <span>좋아요</span>
        </div>
        <div style={styles.commentInputBtn}>
          댓글달기
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#FFFFFF",
    height: "100vh",
    display: "flex",
    flexDirection: "column" as const,
    fontFamily: "'NanumSquareNeo', sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    padding: "15px 20px",
    alignItems: "center",
  },
  backBtn: { cursor: "pointer" },
  moreBtn: { cursor: "pointer" },
  contentArea: {
    flex: 1,
    overflowY: "auto" as const,
    padding: "0 20px",
  },
  title: {
    fontSize: "20px",
    fontWeight: "bold",
    margin: "10px 0 20px 0",
  },
  authorSection: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "30px",
  },
  profileImage: {
    width: "48px",
    height: "48px",
    borderRadius: "50%",
    backgroundColor: "#F5F5F5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  authorInfo: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "4px",
  },
  metaTop: {
    fontSize: "12px",
    color: "#999",
    display: "flex",
    gap: "8px",
  },
  date: {},
  views: {},
  authorName: {
    fontSize: "14px",
    color: "#666",
  },
  content: {
    fontSize: "16px",
    lineHeight: "1.6",
    minHeight: "200px",
    marginBottom: "40px",
    whiteSpace: "pre-wrap" as const,
  },
  commentSection: {
    borderTop: "1px solid #F0F0F0",
    paddingTop: "20px",
    paddingBottom: "100px",
  },
  commentItem: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
  },
  profileImageSmall: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "#F5F5F5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  commentContent: {
    flex: 1,
  },
  commentMeta: {
    display: "flex",
    gap: "8px",
    fontSize: "12px",
    marginBottom: "4px",
  },
  commentAuthor: { color: "#666", fontWeight: "bold" },
  commentDate: { color: "#999" },
  commentText: { fontSize: "14px", marginBottom: "8px" },
  replyBtn: { fontSize: "12px", color: "#666" },
  commentLike: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    gap: "4px",
  },
  commentLikeCount: { fontSize: "10px", color: "#999" },
  bottomBar: {
    padding: "15px 20px",
    borderTop: "1px solid #EEE",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF",
  },
  likeBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
  },
  commentInputBtn: {
    padding: "8px 20px",
    borderRadius: "20px",
    border: "1px solid #000",
    fontSize: "14px",
    cursor: "pointer",
  },
  loading: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
  }
};

export default PostDetail;
