import { ProfileScreen } from "@/components/ProfileScreen";
import { colors } from "@/constants/colors";
import { useUser } from "@/hooks/useUser";
import { useAuth } from "@/providers/AuthProvider";
import { Redirect, useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";

export default function UserProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { data: profile, isLoading } = useUser(id);

  if (id === user?.uid) return <Redirect href="/(tabs)/profile" />;

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
        }}
      >
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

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
        <Text style={{ color: colors.text }}>Usuário não encontrado.</Text>
      </View>
    );
  }

  return <ProfileScreen profile={profile} isMe={false} />;
}
