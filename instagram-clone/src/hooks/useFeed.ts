import { getFeed } from "@/services/posts";
import { useInfiniteQuery } from "@tanstack/react-query";
import { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";

export function useFeed() {
  return useInfiniteQuery({
    queryKey: ["feed"], // a mesma chave que o useAddComment invalida
    initialPageParam: null as QueryDocumentSnapshot<DocumentData> | null,
    queryFn: ({ pageParam }) => getFeed(pageParam),
    getNextPageParam: (last) => last.cursor, // null = fim da lista
  });
}
