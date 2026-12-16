import { ProfileScreen } from "@/components/ProfileScreen";
import { colors } from "@/constants/colors";
import { useAuth } from "@/providers/AuthProvider";
import { signOut } from "@/services/auth";
import { Pressable, Text, View } from "react-native";

export default function Profile() {
  const { profile } = useAuth();

  if (!profile) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Pressable onPress={signOut}>
          <Text style={{ color: colors.text }}>Sair</Text>
        </Pressable>
      </View>
    );
  }

  return <ProfileScreen profile={profile} isMe />;
}
