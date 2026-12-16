import { getUserPosts } from "@/services/users";
import { useQuery } from "@tanstack/react-query";

export const useUserPosts = (uid?: string) =>
  useQuery({
    queryKey: ["userPosts", uid],
    queryFn: () => getUserPosts(uid!),
    enabled: !!uid,
  });
