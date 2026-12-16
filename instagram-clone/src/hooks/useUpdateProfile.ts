import { useMutation } from "@tanstack/react-query";

import { useAuth } from "@/providers/AuthProvider";
import { auth } from "@/services/firebase";
import { uploadImage } from "@/services/upload";
import { updateProfile } from "@/services/users";

type Input = { uri?: string | null; username: string; bio: string };

export function useUpdateProfile() {
  const { profile, setProfile } = useAuth();

  return useMutation({
    mutationFn: async ({ uri, username, bio }: Input) => {
      const uid = auth.currentUser?.uid;

      if (!uid) throw new Error("Usuário não logado");

      const avatarUrl = uri ? await uploadImage(uri) : undefined;

      const data = {
        username: username.trim().toLowerCase(),
        bio: bio.trim(),
        ...(avatarUrl ? { avatarUrl } : {}),
      };

      await updateProfile(uid, data);
      return data;
    },

    onSuccess: (data) => {
      if (profile) setProfile({ ...profile, ...data });
    },
  });
}
