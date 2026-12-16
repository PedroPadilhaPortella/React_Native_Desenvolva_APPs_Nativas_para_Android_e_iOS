import { colors } from "@/constants/colors";
import { ActivityIndicator, StyleSheet, View } from "react-native";

type PullIndicatorProps = {
  pull: number;
  refreshing: boolean;
};

export function PullIndicator({ pull, refreshing }: PullIndicatorProps) {
  if (pull <= 0 && !refreshing) return null;

  return (
    <View style={[styles.indicator, { height: refreshing ? 50 : pull }]}>
      <ActivityIndicator
        color={colors.text}
        animating={refreshing || pull >= 70}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  indicator: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});
