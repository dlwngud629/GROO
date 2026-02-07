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
  nickname?: string;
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
  likedPostMap: Record<number, boolean>;
  setBoards: (boards: Board[]) => void;
  setPosts: (posts: Post[]) => void;
  addPosts: (posts: Post[]) => void;
  setNextCursor: (cursor: number | null) => void;
  setCurrentBoardId: (boardId: number | null) => void;
  setCurrentPost: (post: Post | null) => void;
  setLikedPost: (postId: number, liked: boolean) => void;
  updatePostInList: (updatedPost: Post) => void;
  removePostInList: (postId: number) => void;
  clearBoardState: () => void;
}

export const useBoardStore = create<BoardState>((set) => ({
  boards: [],
  posts: [],
  currentBoardId: null,
  currentPost: null,
  nextCursor: null,
  likedPostMap: {},
  setBoards: (boards) => set({ boards }),
  setPosts: (posts) => set({ posts }),
  addPosts: (posts) => set((state) => ({ posts: [...state.posts, ...posts] })),
  setNextCursor: (cursor) => set({ nextCursor: cursor }),
  setCurrentBoardId: (boardId) => set({ currentBoardId: boardId }),
  setCurrentPost: (post) => set({ currentPost: post }),
  setLikedPost: (postId, liked) =>
    set((state) => ({
      likedPostMap: { ...state.likedPostMap, [postId]: liked },
    })),
  updatePostInList: (updatedPost) =>
    set((state) => ({
      posts: state.posts.map((p) =>
        p.postId === updatedPost.postId ? updatedPost : p,
      ),
    })),
  removePostInList: (postId) =>
    set((state) => {
      const { [postId]: _removed, ...nextLikedPostMap } = state.likedPostMap;
      return {
        posts: state.posts.filter((p) => p.postId !== postId),
        likedPostMap: nextLikedPostMap,
        currentPost:
          state.currentPost?.postId === postId ? null : state.currentPost,
      };
    }),
  clearBoardState: () =>
    set({
      boards: [],
      posts: [],
      currentBoardId: null,
      currentPost: null,
      nextCursor: null,
      likedPostMap: {},
    }),
}));
