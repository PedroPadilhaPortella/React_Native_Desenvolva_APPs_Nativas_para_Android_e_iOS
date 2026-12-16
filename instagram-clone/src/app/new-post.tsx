import { colors } from "@/constants/colors";
import { useCreatePost } from "@/hooks/useCreatePost";
import { useAuth } from "@/providers/AuthProvider";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function NewPost() {
  const { mutate, isPending } = useCreatePost();
  const { profile } = useAuth();
  const router = useRouter();

  const [uri, setUri] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [ratio, setRatio] = useState(1);

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });

    if (!res.canceled) {
      const a = res.assets[0];
      setUri(a.uri);
      setRatio(a.width / a.height);
    }
  };

  const publish = () => {
    if (!uri || !profile) return;
    mutate(
      {
        uri,
        caption,
        username: profile.username,
        avatarUrl: profile.avatarUrl,
        aspectRatio: ratio,
      },
      {
        onSuccess: () => router.back(),
        onError: () =>
          Alert.alert("Erro", "Não foi possível publicar. Tente novamente."),
      },
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          disabled={isPending}
        >
          <Ionicons name="close" size={28} color={colors.text} />
        </Pressable>
        <Text style={styles.title}>Novo post</Text>
        <Pressable onPress={publish} disabled={!uri || isPending} hitSlop={10}>
          {isPending ? (
            <ActivityIndicator color="#3797f0" />
          ) : (
            <Text style={[styles.share, !uri && { opacity: 0.4 }]}>
              Compartilhar
            </Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 16 }}
      >
        <Pressable onPress={pick} style={styles.preview} disabled={isPending}>
          {uri ? (
            <Image
              source={{ uri }}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          ) : (
            <View style={{ alignItems: "center", gap: 8 }}>
              <Ionicons
                name="image-outline"
                size={48}
                color={colors.textMuted}
              />
              <Text style={{ color: colors.textMuted }}>
                Toque para escolher uma foto
              </Text>
            </View>
          )}
        </Pressable>

        <TextInput
          style={styles.input}
          placeholder="Escreva uma legenda..."
          placeholderTextColor={colors.textMuted}
          value={caption}
          onChangeText={setCaption}
          multiline
          maxLength={2200}
          editable={!isPending}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: { color: colors.text, fontWeight: "700", fontSize: 16 },
  share: { color: "#3797f0", fontWeight: "700" },
  preview: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: colors.border,
    borderRadius: 8,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  input: { color: colors.text, minHeight: 80, textAlignVertical: "top" },
});
