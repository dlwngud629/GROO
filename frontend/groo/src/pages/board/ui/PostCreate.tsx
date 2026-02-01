import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { boardApi } from "../../../shared/api/board";
import { useBoardStore } from "../../../entities/board/model/store";
import { mileageApi } from "../../../shared/api/mileage";

const PostCreate = () => {
  const navigate = useNavigate();
  const { currentBoardId } = useBoardStore();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");

  const handleComplete = async () => {
    if (!title.trim() || !content.trim()) {
      alert("제목과 내용을 입력해주세요.");
      return;
    }

    if (!currentBoardId) {
      alert("게시판 정보가 없습니다.");
      return;
    }

    try {
      const response = await boardApi.createPost(
        currentBoardId,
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

        alert("게시글 작성이 완료되었습니다.");
        navigate(-1);
      }
    } catch (error: any) {
      const errorData = error.response?.data;
      if (errorData?.code === "INVALID_INPUT_VALUE") {
        alert("입력값이 올바르지 않습니다.");
      } else if (errorData?.code === "BOARD_NOT_FOUND") {
        alert("존재하지 않는 게시판입니다.");
      } else {
        console.error("게시글 작성 실패:", error);
        alert("게시글 작성에 실패했습니다.");
      }
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white font-['NanumSquareNeo',sans-serif] max-w-[450px] mx-auto">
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
        <textarea
          className="flex-1 py-5 text-base border-none outline-none resize-none"
          placeholder="내용을 입력해주세요."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      {/* 태그 영역 */}
      <div className="py-[15px] px-5 border-t border-[#EEEEEE] bg-[#F9F9F9]">
        <input
          className="w-full text-sm border-none bg-transparent outline-none text-[#666666]"
          placeholder="태그를 입력해주세요. (최대 10개)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
      </div>
    </div>
  );
};

export default PostCreate;
