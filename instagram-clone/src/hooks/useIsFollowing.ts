import { auth } from "@/services/firebase";
import { isFollowing } from "@/services/follows";
import { useQuery } from "@tanstack/react-query";

export const useIsFollowing = (target: string) => {
  return useQuery({
    queryKey: ["isFollowing", target],
    queryFn: () => isFollowing(auth.currentUser!.uid, target),
    enabled: !!auth.currentUser,
  });
};
