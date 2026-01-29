import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { boardApi } from "../../../shared/api/board";
import { useBoardStore } from "../../../entities/board/model/store";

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
      const response = await boardApi.createPost(currentBoardId, title, content);
      
      // API 명세서: 201 SUCCESS
      if (response.status === 201 && response.data.code === "SUCCESS") {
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
    <div style={styles.container}>
      {/* 헤더 영역 */}
      <div style={styles.header}>
        <span style={styles.headerAction} onClick={() => navigate(-1)}>
          취소
        </span>
        <span style={styles.headerTitle}>글쓰기</span>
        <span
          style={{
            ...styles.headerAction,
            color: title && content ? "#000000" : "#CCCCCC",
          }}
          onClick={handleComplete}
        >
          완료
        </span>
      </div>

      {/* 입력 영역 */}
      <div style={styles.inputContainer}>
        <input
          style={styles.titleInput}
          placeholder="제목을 입력해주세요. (50자 이내)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={50}
        />
        <textarea
          style={styles.contentInput}
          placeholder="내용을 입력해주세요."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      {/* 태그 영역 */}
      <div style={styles.tagContainer}>
        <input
          style={styles.tagInput}
          placeholder="태그를 입력해주세요. (최대 10개)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column" as const,
    height: "100vh",
    backgroundColor: "#FFFFFF",
    fontFamily: "'NanumSquareNeo', sans-serif",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "15px 20px",
    borderBottom: "1px solid #EEEEEE",
    height: "60px",
    boxSizing: "border-box" as const,
  },
  headerTitle: {
    fontSize: "18px",
    fontWeight: "bold" as const,
  },
  headerAction: {
    fontSize: "16px",
    cursor: "pointer",
    color: "#999999",
  },
  inputContainer: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    padding: "0 20px",
  },
  titleInput: {
    padding: "20px 0",
    fontSize: "16px",
    border: "none",
    borderBottom: "1px solid #EEEEEE",
    outline: "none",
  },
  contentInput: {
    flex: 1,
    padding: "20px 0",
    fontSize: "16px",
    border: "none",
    outline: "none",
    resize: "none" as const,
  },
  tagContainer: {
    padding: "15px 20px",
    borderTop: "1px solid #EEEEEE",
    backgroundColor: "#F9F9F9",
  },
  tagInput: {
    width: "100%",
    fontSize: "14px",
    border: "none",
    backgroundColor: "transparent",
    outline: "none",
    color: "#666666",
  },
};

export default PostCreate;
