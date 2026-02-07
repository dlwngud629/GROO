import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Smile } from "lucide-react";
import { boardApi } from "../../../shared/api/board";
import { useBoardStore } from "../../../entities/board/model/store";
import { mileageApi } from "../../../shared/api/mileage";
import Modal from "../../../shared/ui/Modal/Modal";
import Button from "../../../shared/ui/Button/Button";

const PostCreate = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { boards, setBoards } = useBoardStore();
  const parsedEditPostId = Number(searchParams.get("postId"));
  const isEditMode =
    searchParams.get("mode") === "edit" &&
    Number.isFinite(parsedEditPostId) &&
    parsedEditPostId > 0;
  const editPostId = isEditMode ? parsedEditPostId : null;
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedBoardId, setSelectedBoardId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const showAlert = (message: string) => {
    setModalMessage(message);
    setIsModalOpen(true);
  };

  useEffect(() => {
    const fetchBoards = async () => {
      try {
        const response = await boardApi.getBoards();
        if (response.data.code === "SUCCESS") {
          const boardList = response.data.data.items;
          setBoards(boardList);
          const firstSelectableBoard = boardList.find(
            (board: any) => board.boardName !== "인기글",
          );
          if (firstSelectableBoard && !isEditMode) {
            setSelectedBoardId(firstSelectableBoard.boardId);
          }
        }
      } catch (error) {
        console.error("Failed to fetch boards:", error);
      }
    };
    void fetchBoards();
  }, [isEditMode, setBoards]);

  useEffect(() => {
    if (!isEditMode || !editPostId) return;
    let cancelled = false;

    const fetchPostDetail = async () => {
      setIsLoading(true);
      try {
        const response = await boardApi.getPostDetail(editPostId);
        if (cancelled) return;
        if (response.data.code === "SUCCESS") {
          const postDetail = response.data.data;
          setTitle(postDetail.title ?? "");
          setContent(postDetail.content ?? "");
          setSelectedBoardId(postDetail.boardId);
        } else {
          showAlert("게시글 정보를 불러오지 못했습니다.");
        }
      } catch (error: any) {
        if (!cancelled) {
          const errorCode = error?.response?.data?.code;
          if (errorCode === "POST_NOT_FOUND") {
            showAlert("이미 삭제되었거나 존재하지 않는 게시글입니다.");
          } else {
            showAlert("게시글 정보를 불러오지 못했습니다.");
          }
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchPostDetail();
    return () => {
      cancelled = true;
    };
  }, [editPostId, isEditMode]);

  const handleComplete = async () => {
    if (!title.trim() || !content.trim() || isLoading) return;

    if (isEditMode) {
      if (!editPostId) {
        showAlert("수정할 게시글 정보가 올바르지 않습니다.");
        return;
      }
      setIsLoading(true);
      try {
        const response = await boardApi.updatePost(editPostId, title, content);
        if (response.data.code === "SUCCESS") {
          navigate(`/boards/${editPostId}`, { replace: true });
        }
      } catch (error: any) {
        const errorData = error.response?.data;
        if (errorData?.code === "INVALID_INPUT_VALUE") {
          showAlert("입력값이 올바르지 않습니다.");
        } else if (errorData?.code === "POST_NOT_FOUND") {
          showAlert("존재하지 않는 게시글입니다.");
        } else if (errorData?.code === "UNAUTHORIZED_POST_ACCESS") {
          showAlert("작성자만 게시글을 수정할 수 있습니다.");
        } else {
          showAlert("게시글 수정에 실패했습니다.");
        }
      } finally {
        setIsLoading(false);
      }
      return;
    }

    if (!selectedBoardId) {
      showAlert("게시판을 선택해주세요.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await boardApi.createPost(
        selectedBoardId,
        title,
        content,
      );

      if (response.status === 201 && response.data.code === "SUCCESS") {
        try {
          await mileageApi.add(1);
        } catch (mileageError) {
          console.error("마일리지 추가 실패:", mileageError);
        }
        navigate(-1);
      }
    } catch (error: any) {
      const errorData = error.response?.data;
      if (errorData?.code === "INVALID_INPUT_VALUE") {
        showAlert("입력값이 올바르지 않습니다.");
      } else if (errorData?.code === "BOARD_NOT_FOUND") {
        showAlert("존재하지 않는 게시판입니다.");
      } else {
        showAlert("게시글 작성에 실패했습니다.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#F9F5F0] font-nanum max-w-[450px] mx-auto overflow-hidden">
      <Modal isOpen={isModalOpen} message={modalMessage} onClose={() => setIsModalOpen(false)} />

      {/* 헤더 영역 */}
      <header className="flex justify-between items-center h-[60px] px-6 bg-white/80 backdrop-blur-md border-b border-[#EADFC8]/30 shrink-0 sticky top-0 z-50">
        <button
          className="text-sm font-bold text-[#8B7E74] hover:text-[#5D564E] transition-colors"
          onClick={() => navigate(-1)}
          disabled={isLoading}
        >
          취소
        </button>
        <span className="text-lg opacity-90 groo-header-title">
          {isEditMode ? "글수정" : "글쓰기"}
        </span>
        <Button
          variant="ghost"
          size="none"
          className={`text-sm font-black transition-all ${
            title.trim() && content.trim()
              ? "text-[#A3C68C] hover:scale-105"
              : "text-[#EADFC8] pointer-events-none"
          }`}
          onClick={handleComplete}
          isLoading={isLoading}
          disabled={!title.trim() || !content.trim()}
        >
          {isEditMode ? "수정" : "완료"}
        </Button>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* 입력 카드 */}
        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-white flex flex-col min-h-[400px]">
          <input
            className="py-4 text-xl font-black text-[#5D564E] border-b border-gray-50 outline-none placeholder:text-[#EADFC8]/50"
            placeholder="제목이 무엇인가요?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={50}
            disabled={isLoading}
          />

          {!isEditMode && (
            <div className="py-6 shrink-0">
              <label className="text-[11px] font-black text-[#A3C68C] tracking-[0.2em] mb-4 block ml-1 opacity-70">
                게시판 선택
              </label>
              <div className="flex gap-2 flex-wrap">
                {boards
                  .filter((board: any) => board.boardName !== "인기글")
                  .map((board: any) => (
                    <button
                      key={board.boardId}
                      type="button"
                      disabled={isLoading}
                      onClick={() => setSelectedBoardId(board.boardId)}
                      className={`px-5 py-2 rounded-full text-[13px] font-black transition-all duration-300 ${
                        selectedBoardId === board.boardId
                          ? "bg-[#A3C68C] text-white shadow-lg shadow-[#A3C68C]/20 scale-105"
                          : "bg-gray-50 text-[#8B7E74] hover:bg-white hover:text-[#A3C68C] border border-transparent hover:border-[#E6F5EB]"
                      }`}
                    >
                      {board.boardName}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {isEditMode && (
            <div className="py-6 shrink-0">
              <label className="text-[11px] font-black text-[#A3C68C] tracking-[0.2em] mb-4 block ml-1 opacity-70">
                게시판
              </label>
              <div className="inline-flex px-4 py-2 rounded-full text-[13px] font-black bg-[#E6F5EB] text-[#6F8F74]">
                {boards.find((board: any) => board.boardId === selectedBoardId)
                  ?.boardName ?? "불러오는 중"}
              </div>
            </div>
          )}

          <textarea
            className="flex-1 py-4 text-base font-medium text-[#5D564E] border-none outline-none resize-none leading-relaxed placeholder:text-[#EADFC8]/50 min-h-[250px]"
            placeholder="나누고 싶은 따뜻한 이야기를 적어주세요."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isLoading}
          />
        </div>

        {/* 안내 팁 카드 */}
        <div className="bg-[#E6F5EB]/60 rounded-[24px] p-5 border border-white flex items-start gap-3 shadow-sm">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm text-[#A3C68C]">
            <Smile size={18} strokeWidth={3} />
          </div>
          <p className="text-[12px] text-[#5D564E] font-bold leading-relaxed">
            {isEditMode ? (
              <>
                수정 내용은 게시글 이력으로 남아요.<br />
                변경 전에 제목과 내용을 다시 한번 확인해주세요.
              </>
            ) : (
              <>
                게시글을 작성하면 <span className="text-[#A3C68C]">1 마일리지</span>를 드려요!
                <br />
                서로를 존중하는 예쁜 마음으로 글을 남겨주세요.
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PostCreate;
