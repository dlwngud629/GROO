import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { boardApi } from "../../../shared/api/board";
import { useBoardStore } from "../../../entities/board/model/store";
import { mileageApi } from "../../../shared/api/mileage";
import Modal from "../../../shared/ui/Modal/Modal";

const PostCreate = () => {
  const navigate = useNavigate();
  const { boards, setBoards } = useBoardStore();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedBoardId, setSelectedBoardId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState("");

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
          // 기본값으로 첫 번째 게시판(인기글 제외) 선택
          const firstSelectableBoard = boardList.find(
            (board: any) => board.boardName !== "인기글",
          );
          if (firstSelectableBoard) {
            setSelectedBoardId(firstSelectableBoard.boardId);
          }
        }
      } catch (error) {
        console.error("Failed to fetch boards:", error);
      }
    };
    fetchBoards();
  }, [setBoards]);

  const handleComplete = async () => {
    if (!title.trim() || !content.trim()) {
      showAlert("제목과 내용을 입력해주세요.");
      return;
    }

    if (!selectedBoardId) {
      showAlert("게시판을 선택해주세요.");
      return;
    }

    try {
      const response = await boardApi.createPost(
        selectedBoardId,
        title,
        content,
      );

      // API 명세서: 201 SUCCESS
      if (response.status === 201 && response.data.code === "SUCCESS") {
        // 마일리지 1 추가
        try {
          await mileageApi.add(1);
        } catch (mileageError) {
          console.error("마일리지 추가 실패:", mileageError);
          // 마일리지 실패해도 게시글 작성은 성공 처리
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
        console.error("게시글 작성 실패:", error);
        showAlert("게시글 작성에 실패했습니다.");
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white font-['NanumBarunGothic',sans-serif] max-w-[450px] mx-auto">
      {/* 헤더 영역 */}
      <div className="flex justify-between items-center py-[15px] px-5 border-b border-[#EEEEEE] h-[60px] box-border">
        <span
          className="text-base cursor-pointer text-[#999999]"
          onClick={() => navigate(-1)}
        >
          취소
        </span>
        <span className="text-lg font-bold">글쓰기</span>
        <span
          className={`text-base cursor-pointer ${title && content ? "text-black" : "text-[#CCCCCC]"}`}
          onClick={handleComplete}
        >
          완료
        </span>
      </div>

      {/* 입력 영역 */}
      <div className="flex-1 flex flex-col px-5">
        <input
          className="py-5 text-base border-none border-b border-[#EEEEEE] outline-none"
          placeholder="제목을 입력해주세요. (50자 이내)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={50}
        />

        {/* 게시판 선택 */}
        <div className="py-4 border-b border-[#EEEEEE]">
          <label className="text-sm text-[#666666] mb-2 block">
            게시판 선택
          </label>
          <div className="flex gap-2 flex-wrap">
            {boards
              .filter((board: any) => board.boardName !== "인기글")
              .map((board: any) => (
                <button
                  key={board.boardId}
                  type="button"
                  onClick={() => setSelectedBoardId(board.boardId)}
                  className={`px-4 py-2 rounded-full border text-sm transition-colors ${
                    selectedBoardId === board.boardId
                      ? "bg-[#A5B68D] text-white border-[#A5B68D]"
                      : "bg-white text-[#666] border-[#DDD] hover:border-[#A5B68D]"
                  }`}
                >
                  {board.boardName}
                </button>
              ))}
          </div>
        </div>

        <textarea
          className="flex-1 py-5 text-base border-none outline-none resize-none"
          placeholder="내용을 입력해주세요."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      <Modal
        isOpen={isModalOpen}
        message={modalMessage}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default PostCreate;
