import { colors } from "@/constants/colors";
import { StyleSheet } from "react-native";

export const authStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  logo: {
    fontFamily: "Shelter",
    fontSize: 48,
    color: colors.text,
    textAlign: "center",
    marginBottom: 24,
  },
  input: {
    backgroundColor: colors.border,
    color: colors.text,
    borderRadius: 8,
    padding: 14,
  },
  button: {
    backgroundColor: "#3797f0",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "700" },
  error: { color: colors.like },
  link: { color: "#3797f0", textAlign: "center", marginTop: 8 },
});
