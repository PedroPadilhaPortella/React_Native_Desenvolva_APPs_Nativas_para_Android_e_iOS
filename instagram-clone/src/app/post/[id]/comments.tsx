import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { CommentInput } from "@/components/CommentInput";
import { colors } from "@/constants/colors";
import { useAddComment } from "@/hooks/useAddComment";
import { useComments } from "@/hooks/useComments";
import { useDeleteComment } from "@/hooks/useDeleteComment";
import { useAuth } from "@/providers/AuthProvider";
import { timeAgo } from "@/utils/format";

export default function Comments() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, user } = useAuth();

  const { mutate, isPending } = useAddComment(id, profile);
  const { mutate: remove } = useDeleteComment(id);
  const { data, isLoading } = useComments(id);

  const confirmDelete = (commentId: string) => {
    if (Platform.OS === "web") {
      if (window.confirm("Apagar comentário?")) remove(commentId);
      return;
    }
    Alert.alert("Apagar comentário", "Essa ação não pode ser desfeita.", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Apagar",
        style: "destructive",
        onPress: () => remove(commentId),
      },
    ]);
  };

  if (isLoading)
    return <ActivityIndicator style={{ flex: 1 }} color={colors.text} />;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.title}>Comentários</Text>
      <FlatList
        data={data}
        keyExtractor={(c) => c.id}
        ListEmptyComponent={
          <Text style={styles.muted}>Seja o primeiro a comentar.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.text}>
                <Text style={styles.bold}>{item.username}</Text>{" "}
                <Text style={styles.muted}>{timeAgo(item.createdAt)}</Text>
              </Text>
              <Text style={styles.text}>{item.text}</Text>
            </View>
            {item.uid === user?.uid && !item.id.startsWith("temp-") && (
              <Pressable onPress={() => confirmDelete(item.id)} hitSlop={8}>
                <Ionicons
                  name="trash-outline"
                  size={18}
                  color={colors.textMuted}
                />
              </Pressable>
            )}
          </View>
        )}
      />
      <CommentInput onSubmit={mutate} disabled={isPending} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 16,
  },
  title: {
    color: colors.text,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
  },
  row: { flexDirection: "row", gap: 10, marginBottom: 16 },
  avatar: { width: 34, height: 34, borderRadius: 17 },
  text: { color: colors.text },
  bold: { fontWeight: "700" },
  muted: { color: colors.textMuted, fontSize: 12 },
});
