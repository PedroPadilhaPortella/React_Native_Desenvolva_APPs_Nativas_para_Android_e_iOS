import { useAuth } from "@/providers/AuthProvider";
import { getProfile } from "@/services/auth";
import { auth } from "@/services/firebase";
import { setFollow } from "@/services/follows";
import { Profile } from "@/types/profile";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

export function useToggleFollow(target: string) {
  const qc = useQueryClient();
  const { setProfile } = useAuth();
  const followKey = ["isFollowing", target];
  const userKey = ["user", target];

  return useMutation({
    mutationFn: (follow: boolean) => {
      const me = auth.currentUser?.uid;
      if (!me) throw new Error("Usuário não logado");
      return setFollow(me, target, follow);
    },

    onMutate: async (follow) => {
      await qc.cancelQueries({ queryKey: followKey });
      await qc.cancelQueries({ queryKey: userKey });
      const prevFollow = qc.getQueryData<boolean>(followKey);
      const prevUser = qc.getQueryData<Profile>(userKey);

      qc.setQueryData(followKey, follow);
      qc.setQueryData<Profile>(
        userKey,
        (old) =>
          old && {
            ...old,
            followersCount: (old.followersCount ?? 0) + (follow ? 1 : -1),
          },
      );
      return { prevFollow, prevUser };
    },

    onError: (_e, _f, ctx) => {
      qc.setQueryData(followKey, ctx?.prevFollow);
      qc.setQueryData(userKey, ctx?.prevUser);
      Alert.alert("Erro", "Não foi possível concluir a ação.");
    },

    onSettled: async () => {
      qc.invalidateQueries({ queryKey: followKey });
      qc.invalidateQueries({ queryKey: userKey });
      // atualiza o "seguindo" do seu próprio perfil
      const me = auth.currentUser?.uid;
      if (me) {
        const p = await getProfile(me);
        if (p) setProfile(p);
      }
    },
  });
}
