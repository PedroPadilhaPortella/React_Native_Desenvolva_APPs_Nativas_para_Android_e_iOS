import { Avatar } from "@/components/Avatar";
import { CommentInput } from "@/components/CommentInput";
import { colors } from "@/constants/colors";
import { useMessages } from "@/hooks/useMessages";
import { useUser } from "@/hooks/useUser";
import { useAuth } from "@/providers/AuthProvider";
import { useChat } from "@/providers/ChatProvider";
import { markRead, sendMessage } from "@/services/chat";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect } from "react";
import {
    Alert,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const { user } = useAuth();
  const { conversations } = useChat();

  const me = user?.uid;
  const parts = id?.split("_") ?? [];
  const other = parts.find((u) => u !== me);
  const valid = !!me && !!other && parts.includes(me) && parts.length === 2;

  const { messages } = useMessages(valid ? id : undefined);
  const { data: otherUser } = useUser(other);

  const unread =
    conversations.find((c) => c.id === id)?.unread?.[me ?? ""] ?? 0;

  useEffect(() => {
    if (valid && unread > 0) markRead(id, me!).catch(() => {});
  }, [unread, id, valid, me]);

  if (!valid) return <Redirect href="/(tabs)/messages" />;

  const send = async (text: string) => {
    try {
      await sendMessage(id, me!, other!, text);
    } catch {
      Alert.alert("Erro", "Não foi possível enviar a mensagem.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingBottom: bottom }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.header, { paddingTop: top + 8 }]}>
        <Pressable hitSlop={10} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </Pressable>
        <Pressable
          style={styles.user}
          onPress={() => router.push(`/user/${other}`)}
        >
          <Avatar uri={otherUser?.avatarUrl} size={34} />
          <Text style={styles.username}>{otherUser?.username ?? ""}</Text>
        </Pressable>
      </View>

      <FlatList
        data={messages}
        inverted
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: 12, gap: 6 }}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={styles.empty}>Envie a primeira mensagem.</Text>
        }
        renderItem={({ item }) => {
          const mine = item.senderUid === me;
          return (
            <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
              <Text style={styles.text}>{item.text}</Text>
            </View>
          );
        }}
      />

      <CommentInput
        onSubmit={send}
        placeholder="Mensagem..."
        buttonLabel="Enviar"
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  user: { flexDirection: "row", alignItems: "center", gap: 10 },
  username: { color: colors.text, fontWeight: "700", fontSize: 16 },
  bubble: {
    maxWidth: "78%",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  mine: { alignSelf: "flex-end", backgroundColor: "#3797f0" },
  theirs: { alignSelf: "flex-start", backgroundColor: colors.border },
  text: { color: colors.text },
  // a lista é invertida, então o vazio aparece de cabeça para baixo sem este ajuste
  empty: {
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 32,
    transform: [{ scaleY: -1 }],
  },
});
