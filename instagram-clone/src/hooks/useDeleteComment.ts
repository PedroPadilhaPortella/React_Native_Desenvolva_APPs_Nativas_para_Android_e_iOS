import { deleteComment } from "@/services/comments";
import { Comment } from "@/types/post";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

export function useDeleteComment(postId: string) {
  const qc = useQueryClient();
  const key = ["comments", postId];

  return useMutation({
    mutationFn: (commentId: string) => deleteComment(postId, commentId),

    onMutate: async (commentId) => {
      await qc.cancelQueries({ queryKey: key });
      const previous = qc.getQueryData<Comment[]>(key);
      qc.setQueryData<Comment[]>(key, (old = []) =>
        old.filter((c) => c.id !== commentId),
      );
      return { previous };
    },

    onError: (_e, _id, ctx) => {
      if (ctx?.previous) qc.setQueryData(key, ctx.previous);
      Alert.alert("Erro", "Não foi possível apagar o comentário.");
    },

    onSettled: () => {
      qc.invalidateQueries({ queryKey: key });
      qc.invalidateQueries({ queryKey: ["feed"] });
    },
  });
}
