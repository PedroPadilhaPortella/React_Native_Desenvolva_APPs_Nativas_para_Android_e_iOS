import { colors } from "@/constants/colors";
import { useIsFollowing } from "@/hooks/useIsFollowing";
import { useToggleFollow } from "@/hooks/useToggleFollow";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

export function FollowButton({ target }: { target: string }) {
  const { data: following, isLoading } = useIsFollowing(target);
  const { mutate, isPending } = useToggleFollow(target);

  if (isLoading)
    return <ActivityIndicator color={colors.text} style={styles.btn} />;

  return (
    <Pressable
      style={[styles.btn, following ? styles.following : styles.follow]}
      onPress={() => !isPending && mutate(!following)}
    >
      <Text style={styles.text}>{following ? "Seguindo" : "Seguir"}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { flex: 1, borderRadius: 8, paddingVertical: 8, alignItems: "center" },
  follow: { backgroundColor: "#3797f0" },
  following: { backgroundColor: colors.border },
  text: { color: colors.text, fontWeight: "600" },
});
