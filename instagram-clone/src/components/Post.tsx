import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors } from "@/constants/colors";
import { useDeletePost } from "@/hooks/useDeletePost";
import { useToggleLike } from "@/hooks/useToggleLike";
import { useAuth } from "@/providers/AuthProvider";
import { Post as PostType } from "@/types/post";
import { compactNumber, timeAgo } from "@/utils/format";
import { Avatar } from "./Avatar";

type PostProps = {
  post: PostType;
  expanded?: boolean;
};

export function Post({ post, expanded = false }: PostProps) {
  const { mutate: remove, isPending: deleting } = useDeletePost();
  const { mutate: toggleLike, isPending } = useToggleLike();
  const router = useRouter();
  const { user } = useAuth();

  const [measured, setMeasured] = useState<number>();
  const [saved, setSaved] = useState(false);

  const isOwner = user?.uid === post.uid;

  const raw = post.aspectRatio ?? measured ?? 1;
  const ratio = Math.min(Math.max(raw, 0.8), 1.91);

  const onLike = () => {
    if (isPending) return; // evita toques rápidos duplicados
    toggleLike({ postId: post.id, like: !post.likedByMe });
  };

  const doDelete = () =>
    remove(post.id, { onSuccess: () => expanded && router.back() });

  const confirmDelete = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Excluir este post? Essa ação não pode ser desfeita."))
        doDelete();
      return;
    }
    Alert.alert("Excluir post", "Essa ação não pode ser desfeita.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: doDelete },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.profile}
          onPress={() => router.push(`/user/${post.uid}`)}
        >
          <Avatar uri={post.avatarUrl} size={34} />
          <Text style={styles.username}>{post.username}</Text>
        </Pressable>
        {/* <Ionicons
          name="ellipsis-horizontal"
          size={20}
          color={colors.text}
          style={{ marginLeft: "auto" }}
        /> */}
      </View>

      <Image
        source={{ uri: post.imageUrl }}
        style={{ width: "100%", aspectRatio: ratio }}
        contentFit="cover"
        transition={200}
        onLoad={(e) => {
          if (!post.aspectRatio) setMeasured(e.source.width / e.source.height);
        }}
      />

      <View style={styles.actions}>
        <Pressable style={styles.action} onPress={onLike} hitSlop={8}>
          <Ionicons
            name={post.likedByMe ? "heart" : "heart-outline"}
            size={28}
            color={post.likedByMe ? colors.like : colors.text}
          />
          {post.likesCount > 0 && (
            <Text style={styles.count}>{compactNumber(post.likesCount)}</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.action}
          hitSlop={8}
          onPress={() =>
            router.push({
              pathname: "/post/[id]/comments",
              params: { id: post.id },
            })
          }
        >
          <Ionicons name="chatbubble-outline" size={25} color={colors.text} />
          {post.commentsCount > 0 && (
            <Text style={styles.count}>
              {compactNumber(post.commentsCount)}
            </Text>
          )}
        </Pressable>

        <Ionicons name="paper-plane-outline" size={25} color={colors.text} />

        {isOwner && (
          <Pressable
            style={{ marginLeft: "auto" }}
            hitSlop={10}
            onPress={confirmDelete}
            disabled={deleting}
          >
            <Ionicons name="trash-outline" size={20} color={colors.text} />
          </Pressable>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.text} numberOfLines={2}>
          <Text style={styles.bold}>{post.username}</Text> {post.caption}
        </Text>
        <Text style={styles.muted}>{timeAgo(post.createdAt)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 10,
  },
  profile: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: { width: 34, height: 34, borderRadius: 17 },
  username: { color: colors.text, fontWeight: "600" },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  action: { flexDirection: "row", alignItems: "center", gap: 6 },
  count: { color: colors.text, fontWeight: "600" },
  info: { paddingHorizontal: 12, paddingTop: 8, gap: 4 },
  text: { color: colors.text },
  bold: { fontWeight: "700" },
  muted: { color: colors.textMuted, fontSize: 12 },
});
