import { auth } from "@/services/firebase";
import { createPost } from "@/services/posts";
import { uploadImage } from "@/services/upload";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type Input = {
  uri: string;
  caption: string;
  username: string;
  avatarUrl: string;
  aspectRatio: number;
};

export function useCreatePost() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      uri,
      caption,
      username,
      avatarUrl,
      aspectRatio,
    }: Input) => {
      const u = auth.currentUser;
      if (!u) throw new Error("Usuário não logado");
      const imageUrl = await uploadImage(uri);
      await createPost(
        imageUrl,
        caption,
        { uid: u.uid, username, avatarUrl },
        aspectRatio,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["feed"] });
      qc.invalidateQueries({ queryKey: ["userPosts"] });
    },
  });
}
