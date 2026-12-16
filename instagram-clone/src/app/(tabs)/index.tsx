import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { FeedHeader } from "@/components/FeedHeader";
import { Post } from "@/components/Post";
import { PullIndicator } from "@/components/PullIndicator";
import { colors } from "@/constants/colors";
import { useFeed } from "@/hooks/useFeed";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";

export default function Feed() {
  const {
    webProps,
    pull,
    refreshing: pulling,
  } = usePullToRefresh(() => refetch());

  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFeed();
  const posts = data?.pages.flatMap((p) => p.posts) ?? [];

  return (
    <View style={styles.container}>
      <FeedHeader unreadCount={3} />

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.text} />
      ) : isError ? (
        <Text style={styles.error}>Não foi possível carregar o feed.</Text>
      ) : (
        <>
          <PullIndicator pull={pull} refreshing={pulling} />
          <FlatList
            {...webProps}
            data={posts}
            keyExtractor={(p) => p.id}
            renderItem={({ item }) => <Post post={item} />}
            onRefresh={refetch}
            refreshing={isRefetching}
            onEndReached={() =>
              hasNextPage && !isFetchingNextPage && fetchNextPage()
            }
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              isFetchingNextPage ? (
                <ActivityIndicator color={colors.text} />
              ) : null
            }
            ListEmptyComponent={
              <Text style={styles.emptyList}>Nenhum post ainda.</Text>
            }
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  error: {
    color: colors.text,
    textAlign: "center",
    marginTop: 40,
  },
  emptyList: {
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 40,
  },
});
