import { getUser } from "@/services/users";
import { useQuery } from "@tanstack/react-query";

export const useUser = (uid?: string) =>
  useQuery({
    queryKey: ["user", uid],
    queryFn: () => getUser(uid!),
    enabled: !!uid,
  });
