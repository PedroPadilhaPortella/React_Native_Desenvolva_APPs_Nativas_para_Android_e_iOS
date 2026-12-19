import { Avatar } from "@/components/Avatar";
import { FeedHeader } from "@/components/FeedHeader";
import { colors } from "@/constants/colors";
import { useDebounce } from "@/hooks/useDebounce";
import { useSearchUsers } from "@/hooks/useSearchUsers";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Search() {
  const { top } = useSafeAreaInsets();
  const router = useRouter();

  const [text, setText] = useState("");
  const term = useDebounce(text);
  const { data, isFetching, error } = useSearchUsers(term);

  const hasTerm = term.trim().length > 0;

  return (
    <View style={styles.container}>
      <FeedHeader />
      <View style={[styles.header, { paddingTop: top + 8 }]}>
        <View style={styles.inputBox}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Pesquisar"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {isFetching ? (
            <ActivityIndicator size="small" color={colors.textMuted} />
          ) : (
            !!text && (
              <Pressable onPress={() => setText("")} hitSlop={8}>
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={colors.textMuted}
                />
              </Pressable>
            )
          )}
        </View>
      </View>

      <FlatList
        data={hasTerm ? (data ?? []) : []}
        keyExtractor={(u) => u.uid}
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={Keyboard.dismiss}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => router.push(`/user/${item.uid}`)}
          >
            <Avatar uri={item.avatarUrl} size={48} />
            <View style={{ flex: 1 }}>
              <Text style={styles.username}>{item.username}</Text>
              {!!item.bio && (
                <Text style={styles.bio} numberOfLines={1}>
                  {item.bio}
                </Text>
              )}
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={styles.empty}>
            {error
              ? "Não foi possível buscar."
              : !hasTerm
                ? "Busque pelo nome de usuário."
                : isFetching
                  ? ""
                  : "Nenhum usuário encontrado."}
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 16, paddingBottom: 8 },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
  },
  input: { flex: 1, color: colors.text },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  username: { color: colors.text, fontWeight: "600" },
  bio: { color: colors.textMuted, fontSize: 13 },
  empty: { color: colors.textMuted, textAlign: "center", marginTop: 32 },
});
