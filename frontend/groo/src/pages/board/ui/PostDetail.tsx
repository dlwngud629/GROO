import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { boardApi } from "../../../shared/api/board";
import { mileageApi } from "../../../shared/api/mileage";
import { useAuthStore } from "../../../entities/user/model/store";
import Modal from "../../../shared/ui/Modal/Modal";

interface PostDetail {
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
  const [post, setPost] = useState<PostDetail | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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

        // 추천 여부 확인
        const isRecommended = likedRes.data?.data?.recommended || false;
        setIsLiked(isRecommended);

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
    if (!postId) return;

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
      console.error("좋아요 처리 실패:", error);
      showAlert("좋아요 처리 중 오류가 발생했습니다.");
    }
  };

  const handleCommentSubmit = async () => {
    if (!commentText.trim()) {
      showAlert("댓글을 입력해주세요.");
      return;
    }

    if (!postId) return;

    try {
      // 댓글 작성 API 호출
      await boardApi.createComment(Number(postId), commentText);

      // 마일리지 1 추가
      try {
        await mileageApi.add(1);
      } catch (mileageError) {
        console.error("마일리지 추가 실패:", mileageError);
      }

      setCommentText("");
      setShowCommentInput(false);

      // 댓글 목록 재조회
      const commentRes = await boardApi.getComments(Number(postId));
      if (commentRes.data.code === "SUCCESS") {
        setComments(commentRes.data.data.items);
      }
    } catch (error) {
      console.error("댓글 작성 실패:", error);
      showAlert("댓글 작성에 실패했습니다.");
    }
  };

  // 댓글 수정 핸들러
  const handleCommentUpdate = async (commentId: number) => {
    if (!postId || !editingCommentText.trim()) return;

    try {
      await boardApi.updateComment(
        Number(postId),
        commentId,
        editingCommentText,
      );

      // 댓글 목록 재조회
      const commentRes = await boardApi.getComments(Number(postId));
      if (commentRes.data.code === "SUCCESS") {
        setComments(commentRes.data.data.items);
      }

      setEditingCommentId(null);
      setEditingCommentText("");
    } catch (error) {
      console.error("댓글 수정 실패:", error);
      showAlert("댓글 수정에 실패했습니다.");
    }
  };

  // 댓글 삭제 핸들러
  const handleCommentDelete = async (commentId: number) => {
    if (!postId) return;

    if (!confirm("댓글을 삭제하시겠습니까?")) return;

    try {
      await boardApi.deleteComment(Number(postId), commentId);

      // 댓글 목록 재조회
      const commentRes = await boardApi.getComments(Number(postId));
      if (commentRes.data.code === "SUCCESS") {
        setComments(commentRes.data.data.items);
      }
    } catch (error) {
      console.error("댓글 삭제 실패:", error);
      showAlert("댓글 삭제에 실패했습니다.");
    }
  };

  if (isLoading)
    return (
      <div className="flex justify-center items-center h-screen">
        로딩 중...
      </div>
    );
  if (!post)
    return (
      <div className="flex justify-center items-center h-screen">
        게시글을 찾을 수 없습니다.
      </div>
    );

  return (
    <div className="bg-white h-screen flex flex-col font-['NanumBarunGothic',sans-serif] max-w-[450px] mx-auto">
      {/* 상단 헤더 */}
      <div className="flex justify-between py-[15px] px-5 items-center">
        <div className="cursor-pointer" onClick={() => navigate(-1)}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#000"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </div>
        {user && post && user.memberId === post.memberId && (
          <div className="flex gap-3">
            <button
              className="text-sm text-[#666] px-3 py-1 border border-[#DDD] rounded"
              onClick={() => showAlert("수정 기능은 추후 구현 예정입니다.")}
            >
              수정
            </button>
            <button
              className="text-sm text-[#FF6B6B] px-3 py-1 border border-[#FF6B6B] rounded"
              onClick={() => {
                if (confirm("정말 삭제하시겠습니까?")) {
                  showAlert("삭제 기능은 추후 구현 예정입니다.");
                }
              }}
            >
              삭제
            </button>
          </div>
        )}
        {(!user || !post || user.memberId !== post.memberId) && (
          <div className="cursor-pointer">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#000"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="1"></circle>
              <circle cx="12" cy="5" r="1"></circle>
              <circle cx="12" cy="19" r="1"></circle>
            </svg>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-5">
        {/* 제목 및 작성자 정보 */}
        <h1 className="text-xl font-bold my-[10px] mb-5">{post.title}</h1>
        <div className="flex items-center gap-3 mb-[30px]">
          <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#CCC"
              strokeWidth="2"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <circle cx="8.5" cy="8.5" r="1.5"></circle>
              <polyline points="21 15 16 10 5 21"></polyline>
            </svg>
          </div>
          <div className="flex flex-col gap-1">
            <div className="text-xs text-[#999] flex gap-2">
              <span>{post.createdAt.split(" ")[0]}</span>
              <span>조회 107</span>
            </div>
            <div className="text-sm text-[#666]">
              {(post as any).nickname || `사용자 ${post.memberId}`}
            </div>
          </div>
        </div>

        {/* 본문 내용 */}
        <div className="text-base leading-[1.6] min-h-[200px] mb-10 whitespace-pre-wrap">
          {post.content}
        </div>

        {/* 댓글 영역 */}
        <div className="border-t border-[#000000] pt-5 pb-[100px]">
          {comments.map((comment) => (
            <div key={comment.postCommentId} className="flex gap-3 mb-5">
              <div className="w-9 h-9 rounded-full bg-[#F5F5F5] flex items-center justify-center flex-shrink-0">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#CCC"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                  <circle cx="8.5" cy="8.5" r="1.5"></circle>
                  <polyline points="21 15 16 10 5 21"></polyline>
                </svg>
              </div>
              <div className="flex-1">
                <div className="flex gap-2 text-xs mb-1">
                  <span className="text-[#666] font-bold">
                    {(comment as any).nickname || `사용자 ${comment.memberId}`}
                  </span>
                  <span className="text-[#474747]">
                    {comment.createdAt.split(" ")[0]}
                  </span>
                </div>
                {editingCommentId === comment.postCommentId ? (
                  <div className="flex flex-col gap-2">
                    <textarea
                      value={editingCommentText}
                      onChange={(e) => setEditingCommentText(e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded text-sm resize-none"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          handleCommentUpdate(comment.postCommentId)
                        }
                        className="px-3 py-1 bg-[#A5B68D] text-white rounded text-xs"
                      >
                        저장
                      </button>
                      <button
                        onClick={() => {
                          setEditingCommentId(null);
                          setEditingCommentText("");
                        }}
                        className="px-3 py-1 bg-gray-300 text-gray-700 rounded text-xs"
                      >
                        취소
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm">
                    {comment.commentContent || comment.content}
                  </div>
                )}
              </div>
              {user?.memberId === comment.memberId &&
                editingCommentId !== comment.postCommentId && (
                  <div className="flex gap-2 items-start">
                    <button
                      onClick={() => {
                        setEditingCommentId(comment.postCommentId);
                        setEditingCommentText(
                          comment.commentContent || comment.content || "",
                        );
                      }}
                      className="text-xs text-[#666] px-2 py-1 hover:bg-gray-100 rounded"
                    >
                      수정
                    </button>
                    <button
                      onClick={() => handleCommentDelete(comment.postCommentId)}
                      className="text-xs text-[#FF6B6B] px-2 py-1 hover:bg-gray-100 rounded"
                    >
                      삭제
                    </button>
                  </div>
                )}
            </div>
          ))}
        </div>
      </div>

      {/* 하단 고정 바 */}
      <div className="py-[15px] px-5 border-t border-[#EEE] flex justify-between items-center bg-white">
        <div
          className="flex items-center gap-2 text-sm cursor-pointer"
          onClick={handleLikeToggle}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill={isLiked ? "#FF6B6B" : "none"}
            stroke={isLiked ? "#FF6B6B" : "#000"}
            strokeWidth="2"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
          <span>좋아요 {likeCount}</span>
        </div>
        <div
          className="py-2 px-5 rounded-[20px] border border-black text-sm cursor-pointer"
          onClick={() => setShowCommentInput(true)}
        >
          댓글달기
        </div>
      </div>

      {/* 댓글 입력 모달 */}
      {showCommentInput && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50">
          <div className="bg-white w-full rounded-t-3xl p-5 max-w-[450px] mx-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">댓글 작성</h3>
              <button onClick={() => setShowCommentInput(false)}>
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
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="댓글을 입력하세요."
              className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none outline-none"
            />
            <button
              onClick={handleCommentSubmit}
              className="w-full mt-3 py-3 bg-[#A5B68D] text-white rounded-lg font-medium"
            >
              등록
            </button>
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

export default PostDetail;
