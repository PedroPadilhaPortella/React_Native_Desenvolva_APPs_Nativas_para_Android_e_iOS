import { colors } from "@/constants/colors";
import { StyleSheet, Text, View } from "react-native";

export default function Notifications() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Text style={styles.text}>Notificações</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  text: {
    color: colors.text,
    fontSize: 24,
    textAlign: "center",
    marginTop: 20,
  },
});
