import { auth } from "@/services/firebase";
import { setLike } from "@/services/likes";
import { FeedPage } from "@/services/posts";
import { Post as PostType } from "@/types/post";
import {
  InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

type Vars = { postId: string; like: boolean };

export function useToggleLike() {
  const queryClient = useQueryClient();
  const key = ["feed"];

  return useMutation({
    mutationFn: ({ postId, like }: Vars) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error("Usuário não logado");
      return setLike(postId, uid, like);
    },

    onMutate: async ({ postId, like }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<InfiniteData<FeedPage>>(key);

      queryClient.setQueryData<InfiniteData<FeedPage>>(
        key,
        (old) =>
          old && {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              posts: page.posts.map((p) =>
                p.id === postId
                  ? {
                      ...p,
                      likedByMe: like,
                      likesCount: p.likesCount + (like ? 1 : -1),
                    }
                  : p,
              ),
            })),
          },
      );

      queryClient.setQueryData<PostType>(
        ["post", postId],
        (old) =>
          old && {
            ...old,
            likedByMe: like,
            likesCount: old.likesCount + (like ? 1 : -1),
          },
      );

      return { previous };
    },

    onError: (_e, _v, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(key, ctx.previous);
    },

    onSettled: (_d, _e, { postId }) => {
      queryClient.invalidateQueries({ queryKey: key });
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
    },
  });
}
