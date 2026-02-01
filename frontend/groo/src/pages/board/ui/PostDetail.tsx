import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { boardApi } from "../../../shared/api/board";
import { mileageApi } from "../../../shared/api/mileage";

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
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [commentText, setCommentText] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      if (!postId) return;
      setIsLoading(true);
      try {
        const [postRes, commentRes] = await Promise.all([
          boardApi.getPostDetail(Number(postId)),
          boardApi.getComments(Number(postId)),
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

  const handleCommentSubmit = async () => {
    if (!commentText.trim()) {
      alert("댓글을 입력해주세요.");
      return;
    }

    if (!postId) return;

    try {
      // 댓글 작성 API 호출 (추후 구현 필요)
      // await boardApi.createComment(Number(postId), commentText);

      // 마일리지 1 추가
      try {
        await mileageApi.add(1);
      } catch (mileageError) {
        console.error("마일리지 추가 실패:", mileageError);
      }

      alert("댓글이 등록되었습니다.");
      setCommentText("");
      setShowCommentInput(false);

      // 댓글 목록 재조회
      const commentRes = await boardApi.getComments(Number(postId));
      if (commentRes.data.code === "SUCCESS") {
        setComments(commentRes.data.data.items);
      }
    } catch (error) {
      console.error("댓글 작성 실패:", error);
      alert("댓글 작성에 실패했습니다.");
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
    <div className="bg-white h-screen flex flex-col font-['NanumSquareNeo',sans-serif]">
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
              {post.memberId === 3 ? "24개월 맘" : `사용자 ${post.memberId}`}
            </div>
          </div>
        </div>

        {/* 본문 내용 */}
        <div className="text-base leading-[1.6] min-h-[200px] mb-10 whitespace-pre-wrap">
          {post.content}
        </div>

        {/* 댓글 영역 */}
        <div className="border-t border-[#F0F0F0] pt-5 pb-[100px]">
          {comments.map((comment) => (
            <div key={comment.postCommentId} className="flex gap-3 mb-5">
              <div className="w-9 h-9 rounded-full bg-[#F5F5F5] flex items-center justify-center">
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
                    사용자 {comment.memberId}
                  </span>
                  <span className="text-[#999]">
                    {comment.createdAt.split(" ")[0]}
                  </span>
                </div>
                <div className="text-sm mb-2">{comment.content}</div>
                <div className="text-xs text-[#666]">답글 N개 &gt;</div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#000"
                  strokeWidth="2"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
                <span className="text-[10px] text-[#999]">
                  {comment.recommendationCount}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 하단 고정 바 */}
      <div className="py-[15px] px-5 border-t border-[#EEE] flex justify-between items-center bg-white">
        <div className="flex items-center gap-2 text-sm">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#000"
            strokeWidth="2"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
          <span>좋아요</span>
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
    </div>
  );
};

export default PostDetail;
