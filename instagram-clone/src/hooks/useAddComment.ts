import { addComment } from "@/services/comments";
import { auth } from "@/services/firebase";
import { Comment } from "@/types/post";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

export function useAddComment(
  postId: string,
  profile: { username: string; avatarUrl: string } | null,
) {
  const queryClient = useQueryClient();
  const key = ["comments", postId];

  return useMutation({
    mutationFn: (text: string) => {
      const u = auth.currentUser;
      if (!u) throw new Error("Usuário não logado");
      return addComment(postId, text, {
        uid: u.uid,
        username: profile?.username ?? "usuário",
        avatarUrl: profile?.avatarUrl ?? "",
      });
    },

    onMutate: async (text) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Comment[]>(key);

      const optimistic: Comment = {
        id: `temp-${Date.now()}`,
        uid: auth.currentUser?.uid ?? "",
        username: profile?.username ?? "usuário",
        avatarUrl: profile?.avatarUrl ?? "",
        text,
        likesCount: 0,
        createdAt: new Date().toISOString(),
      };

      queryClient.setQueryData<Comment[]>(key, (old = []) => [
        optimistic,
        ...old,
      ]);
      return { previous };
    },

    onError: (e, _t, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(key, ctx.previous);
      Alert.alert("Erro", "Não foi possível publicar o comentário.");
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      queryClient.invalidateQueries({ queryKey: ["feed"] });
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
    },
  });
}
