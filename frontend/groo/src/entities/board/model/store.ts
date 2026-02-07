import { create } from "zustand";

export interface Board {
  boardId: number;
  boardName: string;
}

export interface Post {
  postId: number;
  boardId: number;
  title: string;
  memberId: number;
  createdAt: string;
  recommendationCount: number;
  content?: string;
  lastEditedAt?: string;
  liked?: boolean;
}

interface BoardState {
  boards: Board[];
  posts: Post[];
  currentBoardId: number | null;
  currentPost: Post | null;
  nextCursor: number | null;
  setBoards: (boards: Board[]) => void;
  setPosts: (posts: Post[]) => void;
  addPosts: (posts: Post[]) => void;
  setNextCursor: (cursor: number | null) => void;
  setCurrentBoardId: (boardId: number | null) => void;
  setCurrentPost: (post: Post | null) => void;
  updatePostInList: (updatedPost: Post) => void;
  clearBoardState: () => void;
}

export const useBoardStore = create<BoardState>((set) => ({
  boards: [],
  posts: [],
  currentBoardId: null,
  currentPost: null,
  nextCursor: null,
  setBoards: (boards) => set({ boards }),
  setPosts: (posts) => set({ posts }),
  addPosts: (posts) => set((state) => ({ posts: [...state.posts, ...posts] })),
  setNextCursor: (cursor) => set({ nextCursor: cursor }),
  setCurrentBoardId: (boardId) => set({ currentBoardId: boardId }),
  setCurrentPost: (post) => set({ currentPost: post }),
  updatePostInList: (updatedPost) =>
    set((state) => ({
      posts: state.posts.map((p) =>
        p.postId === updatedPost.postId ? updatedPost : p,
      ),
    })),
  clearBoardState: () =>
    set({
      boards: [],
      posts: [],
      currentBoardId: null,
      currentPost: null,
      nextCursor: null,
    }),
}));
