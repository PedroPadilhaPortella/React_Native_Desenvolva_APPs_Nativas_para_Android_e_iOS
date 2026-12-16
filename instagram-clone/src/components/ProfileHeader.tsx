import { colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ProfileHeaderProps = { username: string; isMe: boolean };

export function ProfileHeader({ username, isMe }: ProfileHeaderProps) {
  const { top } = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.container, { paddingTop: top + 8 }]}>
      {isMe ? (
        <Pressable hitSlop={10} onPress={() => router.push("/new-post")}>
          <Ionicons name="add" size={32} color={colors.text} />
        </Pressable>
      ) : (
        <View style={{ width: 28 }} />
      )}

      <Text style={styles.title}>{username}</Text>
      {isMe ? (
        <Pressable hitSlop={10} onPress={() => router.push("/edit-profile")}>
          <Ionicons name="menu" size={28} color={colors.text} />
        </Pressable>
      ) : (
        <View style={{ width: 28 }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 8,
    backgroundColor: colors.background,
  },
  title: { color: colors.text, fontWeight: "700", fontSize: 18 },
});
