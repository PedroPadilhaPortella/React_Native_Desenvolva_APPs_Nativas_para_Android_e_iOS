import { authStyles as s } from "@/components/authStyles";
import { colors } from "@/constants/colors";
import { useAuth } from "@/providers/AuthProvider";
import { signUp } from "@/services/auth";
import { Link } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

export default function Register() {
  const { setProfile } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!username.trim()) return setError("Informe um nome de usuário.");
    setError("");
    setLoading(true);
    try {
      const profile = await signUp(email.trim(), password, username);
      setProfile(profile);
    } catch (e: any) {
      setError(
        e.code === "auth/email-already-in-use"
          ? "Esse e-mail já está em uso."
          : e.code === "auth/weak-password"
            ? "A senha precisa ter 6+ caracteres."
            : e.code === "auth/invalid-email"
              ? "E-mail inválido."
              : "Não foi possível criar a conta.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={s.container}>
      <Text style={s.logo}>Instagram</Text>
      <TextInput
        style={s.input}
        placeholder="Nome de usuário"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={s.input}
        placeholder="E-mail"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={s.input}
        placeholder="Senha (mínimo 6 caracteres)"
        placeholderTextColor={colors.textMuted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Pressable style={s.button} onPress={submit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={s.buttonText}>Criar conta</Text>
        )}
      </Pressable>
      <Link href="/login" style={s.link}>
        Já tenho conta
      </Link>
    </View>
  );
}
