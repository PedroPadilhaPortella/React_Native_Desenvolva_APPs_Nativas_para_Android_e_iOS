import { colors } from "@/constants/colors";
import { Text, View } from "react-native";

export default function Messages() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Text>Messages em breve</Text>
    </View>
  );
}
