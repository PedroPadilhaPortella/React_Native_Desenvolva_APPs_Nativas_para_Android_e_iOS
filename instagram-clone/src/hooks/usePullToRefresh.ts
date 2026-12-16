import { useRef, useState } from "react";
import {
    GestureResponderEvent,
    NativeScrollEvent,
    NativeSyntheticEvent,
    Platform,
} from "react-native";

const THRESHOLD = 70;

export function usePullToRefresh(onRefresh: () => Promise<unknown> | void) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef<number | null>(null);
  const scrollY = useRef(0);

  if (Platform.OS !== "web")
    return { webProps: {}, pull: 0, refreshing: false };

  const webProps = {
    scrollEventThrottle: 16,
    onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      scrollY.current = e.nativeEvent.contentOffset.y;
    },
    onTouchStart: (e: GestureResponderEvent) => {
      startY.current =
        scrollY.current <= 0 ? (e.nativeEvent.touches[0]?.pageY ?? null) : null;
    },
    onTouchMove: (e: GestureResponderEvent) => {
      if (startY.current === null || refreshing) return;
      const dy = (e.nativeEvent.touches[0]?.pageY ?? 0) - startY.current;
      setPull(dy > 0 ? Math.min(dy * 0.5, 120) : 0);
    },
    onTouchEnd: async () => {
      const shouldRefresh = pull >= THRESHOLD && !refreshing;
      startY.current = null;
      if (!shouldRefresh) return setPull(0);
      setRefreshing(true);
      setPull(THRESHOLD);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPull(0);
      }
    },
  };

  return { webProps, pull, refreshing };
}
