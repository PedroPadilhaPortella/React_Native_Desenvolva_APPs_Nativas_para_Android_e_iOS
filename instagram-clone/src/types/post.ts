export type Post = {
  id: string;
  uid: string;
  username: string;
  avatarUrl: string;
  imageUrl: string;
  caption: string;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
  likedByMe: boolean;
  aspectRatio?: number;
};

export type Comment = {
  id: string;
  uid: string;
  username: string;
  avatarUrl: string;
  text: string;
  likesCount: number;
  createdAt: string;
};
