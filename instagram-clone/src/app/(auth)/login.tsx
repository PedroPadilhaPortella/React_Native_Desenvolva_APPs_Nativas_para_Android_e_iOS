import { authStyles as s } from "@/components/authStyles";
import { colors } from "@/constants/colors";
import { signIn } from "@/services/auth";
import { Link } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    Text,
    TextInput,
    View,
} from "react-native";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError("");
    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (e: any) {
      setError(
        e.code === "auth/invalid-credential"
          ? "E-mail ou senha incorretos."
          : "Não foi possível entrar.",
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
        placeholder="E-mail"
        placeholderTextColor={colors.textMuted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={s.input}
        placeholder="Senha"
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
          <Text style={s.buttonText}>Entrar</Text>
        )}
      </Pressable>
      <Link href="/register" style={s.link}>
        Criar nova conta
      </Link>
    </View>
  );
}
