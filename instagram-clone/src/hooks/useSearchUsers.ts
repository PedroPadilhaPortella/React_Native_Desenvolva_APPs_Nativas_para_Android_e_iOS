import { searchUsers } from "@/services/users";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export const useSearchUsers = (term: string) =>
  useQuery({
    queryKey: ["searchUsers", term],
    queryFn: () => searchUsers(term),
    enabled: term.trim().length > 0,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
