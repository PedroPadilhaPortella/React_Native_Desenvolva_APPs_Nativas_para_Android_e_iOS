import { colors } from "@/constants/colors";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

type Props = {
  onSubmit: (text: string) => void;
  disabled?: boolean;
};

export function CommentInput({ onSubmit, disabled }: Props) {
  const [text, setText] = useState("");
  const canSend = text.trim().length > 0 && !disabled;

  const send = () => {
    if (!canSend) return;
    onSubmit(text.trim());
    setText("");
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder="Adicione um comentário..."
        placeholderTextColor={colors.textMuted}
        multiline
        maxLength={500}
      />
      <Pressable onPress={send} disabled={!canSend} hitSlop={8}>
        <Text style={[styles.send, !canSend && styles.sendDisabled]}>
          Publicar
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    color: colors.text,
    backgroundColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  send: { color: "#3797f0", fontWeight: "700" },
  sendDisabled: { opacity: 0.4 },
});
