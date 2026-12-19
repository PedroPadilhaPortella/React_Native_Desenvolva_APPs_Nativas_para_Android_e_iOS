import { Avatar } from "@/components/Avatar";
import { FeedHeader } from "@/components/FeedHeader";
import { colors } from "@/constants/colors";
import { useUser } from "@/hooks/useUser";
import { useAuth } from "@/providers/AuthProvider";
import { useChat } from "@/providers/ChatProvider";
import { Conversation } from "@/types/chat";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function Row({ conversation, me }: { conversation: Conversation; me: string }) {
  const router = useRouter();
  const otherUid = conversation.participants.find((u) => u !== me);
  const { data: other } = useUser(otherUid);
  const unread = (conversation.unread?.[me] ?? 0) > 0;

  return (
    <Pressable
      style={styles.row}
      onPress={() => router.push(`/chat/${conversation.id}`)}
    >
      <Avatar uri={other?.avatarUrl} size={54} />
      <View style={{ flex: 1 }}>
        <Text style={styles.username}>{other?.username ?? ""}</Text>
        <Text
          style={[styles.last, unread && styles.lastUnread]}
          numberOfLines={1}
        >
          {conversation.lastMessage}
        </Text>
      </View>
      {unread && <View style={styles.dot} />}
    </Pressable>
  );
}

export default function Messages() {
  const { top } = useSafeAreaInsets();
  const { user } = useAuth();
  const { conversations, loading } = useChat();

  return (
    <View style={styles.container}>
      <FeedHeader />
      <Text style={[styles.title, { paddingTop: top + 12 }]}>Mensagens</Text>
      {loading ? (
        <ActivityIndicator color={colors.text} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => <Row conversation={item} me={user!.uid} />}
          ListEmptyComponent={
            <Text style={styles.empty}>
              Nenhuma conversa ainda. Abra o perfil de alguém e toque em
              Mensagem.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: {
    color: colors.text,
    fontWeight: "700",
    fontSize: 22,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  username: { color: colors.text, fontWeight: "600" },
  last: { color: colors.textMuted, fontSize: 13 },
  lastUnread: { color: colors.text, fontWeight: "700" },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#3797f0" },
  empty: {
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 40,
    paddingHorizontal: 32,
  },
});
