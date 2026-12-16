import { colors } from "@/constants/colors";
import { useUpdateProfile } from "@/hooks/useUpdateProfile";
import { useAuth } from "@/providers/AuthProvider";
import { signOut } from "@/services/auth";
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

export default function EditProfile() {
  const router = useRouter();
  const { profile } = useAuth();
  const { mutate, isPending } = useUpdateProfile();
  const [uri, setUri] = useState<string | null>(null);
  const [username, setUsername] = useState(profile?.username ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!res.canceled) setUri(res.assets[0].uri);
  };

  const save = () => {
    if (!username.trim()) return Alert.alert("Informe um nome de usuário.");
    mutate(
      { uri, username, bio },
      {
        onSuccess: () => router.back(),
        onError: () => Alert.alert("Erro", "Não foi possível salvar."),
      },
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} disabled={isPending}>
          <Text style={styles.cancel}>Cancelar</Text>
        </Pressable>
        <Text style={styles.title}>Editar perfil</Text>
        <Pressable onPress={save} disabled={isPending}>
          {isPending ? (
            <ActivityIndicator color="#3797f0" />
          ) : (
            <Text style={styles.save}>Salvar</Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, gap: 16, alignItems: "center" }}
      >
        <Pressable onPress={pick} style={{ alignItems: "center", gap: 8 }}>
          <Image
            source={{ uri: uri ?? profile?.avatarUrl }}
            style={styles.avatar}
          />
          <Text style={styles.save}>Alterar foto</Text>
        </Pressable>

        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="Nome de usuário"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
        />
        <TextInput
          style={[styles.input, { minHeight: 90, textAlignVertical: "top" }]}
          value={bio}
          onChangeText={setBio}
          multiline
          maxLength={150}
          placeholder="Descrição"
          placeholderTextColor={colors.textMuted}
        />

        <Pressable onPress={signOut} style={{ marginTop: 24 }}>
          <Text style={{ color: colors.like, fontWeight: "700" }}>
            Sair da conta
          </Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: { color: colors.text, fontWeight: "700" },
  cancel: { color: colors.text },
  save: { color: "#3797f0", fontWeight: "700" },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.border,
  },
  input: {
    width: "100%",
    backgroundColor: colors.border,
    color: colors.text,
    borderRadius: 8,
    padding: 14,
  },
});
