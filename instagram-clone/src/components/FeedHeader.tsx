import { colors } from "@/constants/colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Props = {
  unreadCount?: number;
};

export function FeedHeader({ unreadCount = 0 }: Props) {
  const { top } = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={[styles.container, { paddingTop: top + 8 }]}>
      <Pressable hitSlop={10} onPress={() => router.push("/new-post")}>
        <Ionicons name="add" size={32} color={colors.text} />
      </Pressable>

      <View style={styles.logoRow}>
        <Text style={styles.logo}>Instagram</Text>
        <Ionicons name="chevron-down" size={16} color={colors.text} />
      </View>

      <Pressable hitSlop={10} onPress={() => router.push("/notifications")}>
        <Ionicons name="heart-outline" size={28} color={colors.text} />
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {unreadCount > 9 ? "9+" : unreadCount}
            </Text>
          </View>
        )}
      </Pressable>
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
  logoRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  logo: { fontFamily: "Shelter", fontSize: 28, color: colors.text },
  badge: {
    position: "absolute",
    top: -4,
    right: -6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: colors.like,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "700" },
});
