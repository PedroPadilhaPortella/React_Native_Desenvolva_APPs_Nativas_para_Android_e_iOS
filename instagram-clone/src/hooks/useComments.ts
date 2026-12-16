import { getComments } from "@/services/comments";
import { useQuery } from "@tanstack/react-query";

export const useComments = (postId: string) =>
  useQuery({
    queryKey: ["comments", postId],
    queryFn: () => getComments(postId),
  });
