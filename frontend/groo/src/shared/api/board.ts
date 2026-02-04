import { api } from "./base";
import type { ApiResponse } from "./base";

export const boardApi = {
  // 게시판 목록 조회
  getBoards: () => api.get("/boards"),

  // 게시글 목록 조회
  getPosts: (boardId: number, cursor?: number, size: number = 20) =>
    api.get(`/boards/${boardId}/posts`, { params: { cursor, size } }),

  // 게시글 상세 조회
  getPostDetail: (postId: number) => api.get(`/posts/${postId}`),

  // 댓글 목록 조회
  getComments: (postId: number) => api.get(`/posts/${postId}/comments`),

  // 게시글 작성
  createPost: (boardId: number, title: string, content: string) =>
    api.post(`/boards/${boardId}/posts`, { title, content }),

  // 댓글 작성
  createComment: (postId: number, content: string) =>
    api.post(`/posts/${postId}/comments`, { commentContent: content }),

  // 댓글 수정
  updateComment: (postId: number, postCommentId: number, content: string) =>
    api.patch(`/posts/${postId}/comments/${postCommentId}`, {
      commentContent: content,
    }),

  // 댓글 삭제
  deleteComment: (postId: number, postCommentId: number) =>
    api.delete(`/posts/${postId}/comments/${postCommentId}`),

  // 추천 여부 조회
  checkRecommendation: (postId: number) =>
    api.get(`/posts/${postId}/recommendations/me`),

  // 추천 등록
  recommendPost: (postId: number) =>
    api.post(`/posts/${postId}/recommendations`),

  // 추천 취소
  cancelRecommendPost: (postId: number) =>
    api.delete(`/posts/${postId}/recommendations`),

  // 내가 작성한 게시글 조회
  getMyPosts: () => api.get("/members/me/posts"),

  // 내가 작성한 댓글 조회
  getMyComments: () => api.get("/members/me/comments"),
};
