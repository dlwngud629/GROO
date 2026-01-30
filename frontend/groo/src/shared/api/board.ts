import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
});

export const boardApi = {
  // 게시판 목록 조회
  getBoards: () => api.get('/boards'),
  
  // 게시글 목록 조회
  getPosts: (boardId: number, cursor?: number, size: number = 20) => 
    api.get(`/boards/${boardId}/posts`, { params: { cursor, size } }),
    
  // 게시글 상세 조회
  getPostDetail: (postId: number) => 
    api.get(`/posts/${postId}`),
    
  // 댓글 목록 조회
  getComments: (postId: number) => 
    api.get(`/posts/${postId}/comments`),
    
  // 게시글 작성
  createPost: (boardId: number, title: string, content: string) => 
    api.post(`/boards/${boardId}/posts`, { title, content }),
    
  // 추천 등록
  recommendPost: (postId: number) => 
    api.post(`/posts/${postId}/recommendations`),
    
  // 추천 취소
  cancelRecommendPost: (postId: number) => 
    api.delete(`/posts/${postId}/recommendations`),
};
