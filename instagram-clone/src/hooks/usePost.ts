import { getPost } from "@/services/posts";
import { useQuery } from "@tanstack/react-query";

export const usePost = (id?: string) =>
  useQuery({
    queryKey: ["post", id],
    queryFn: () => getPost(id!),
    enabled: !!id,
  });
