import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Avatar } from "@/components/Avatar";
import { ProfileHeader } from "@/components/ProfileHeader";
import { colors } from "@/constants/colors";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { useUserPosts } from "@/hooks/useUserPosts";
import { useAuth } from "@/providers/AuthProvider";
import { getConvId } from "@/services/chat";
import { Profile } from "@/types/profile";
import { compactNumber } from "@/utils/format";
import { Ionicons } from "@expo/vector-icons";
import { FollowButton } from "./FollowButton";
import { PullIndicator } from "./PullIndicator";

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{compactNumber(value)}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function ProfileScreen({
  profile,
  isMe,
}: {
  profile: Profile;
  isMe: boolean;
}) {
  const router = useRouter();
  const { data, isLoading, refetch } = useUserPosts(profile.uid);
  const { user } = useAuth();

  const {
    webProps,
    pull,
    refreshing: pulling,
  } = usePullToRefresh(() => refetch());

  const shareProfile = async () => {
    const url = Linking.createURL(`/user/${profile.uid}`);
    if (Platform.OS === "web") {
      if (navigator.share) await navigator.share({ url });
      else {
        await navigator.clipboard.writeText(url);
        window.alert("Link copiado!");
      }
      return;
    }
    await Share.share({ message: url });
  };

  const header = (
    <View>
      <View style={styles.top}>
        <Avatar uri={profile.avatarUrl} size={86} />
        <View style={styles.stats}>
          <Stat value={data?.count ?? 0} label="posts" />
          <Stat value={profile.followersCount ?? 0} label="seguidores" />
          <Stat value={profile.followingCount ?? 0} label="seguindo" />
        </View>
      </View>

      <View style={styles.bioBox}>
        <Text style={styles.name}>{profile.username}</Text>
        {!!profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}
      </View>

      <View style={styles.buttons}>
        {isMe ? (
          <Pressable
            style={styles.btn}
            onPress={() => router.push("/edit-profile")}
          >
            <Text style={styles.btnText} numberOfLines={1}>
              Editar perfil
            </Text>
          </Pressable>
        ) : (
          <>
            <View style={styles.slot}>
              <FollowButton target={profile.uid} />
            </View>
            {user && (
              <Pressable
                style={styles.btn}
                onPress={() =>
                  router.push(`/chat/${getConvId(user.uid, profile.uid)}`)
                }
              >
                <Text style={styles.btnText} numberOfLines={1}>
                  Mensagem
                </Text>
              </Pressable>
            )}
          </>
        )}
        <Pressable style={styles.iconBtn} onPress={shareProfile} hitSlop={6}>
          <Ionicons name="share-outline" size={18} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ProfileHeader username={profile.username} isMe={isMe} />
      <PullIndicator pull={pull} refreshing={pulling} />
      <FlatList
        {...webProps}
        data={data?.posts ?? []}
        keyExtractor={(p) => p.id}
        numColumns={3}
        ListHeaderComponent={header}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator color={colors.text} style={{ marginTop: 24 }} />
          ) : (
            <Text style={styles.empty}>Nenhum post ainda.</Text>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.cell}
            onPress={() => router.push(`/post/${item.id}`)}
          >
            <Image
              source={{ uri: item.imageUrl }}
              style={{ flex: 1 }}
              contentFit="cover"
            />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", padding: 16, gap: 24 },
  stats: { flex: 1, flexDirection: "row", justifyContent: "space-around" },
  stat: { alignItems: "center" },
  statValue: { color: colors.text, fontWeight: "700", fontSize: 17 },
  statLabel: { color: colors.text, fontSize: 13 },
  bioBox: { paddingHorizontal: 16, gap: 4 },
  name: { color: colors.text, fontWeight: "700" },
  bio: { color: colors.text },
  buttons: { flexDirection: "row", gap: 8, padding: 16 },
  slot: { flex: 1 },
  btn: {
    flex: 1,
    height: 34,
    backgroundColor: colors.border,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: colors.text, fontWeight: "600", textAlign: "center" },
  iconBtn: {
    width: 40,
    height: 34,
    backgroundColor: colors.border,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  cell: { width: "33.333%", aspectRatio: 1, padding: 1 },
  empty: { color: colors.textMuted, textAlign: "center", marginTop: 24 },
});
