import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 20, borderRadius = 8, style }: SkeletonProps) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      })
    );
    animation.start();

    return () => animation.stop();
  }, []);

  const translateX = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  return (
    <View style={[{ width: width as any, height, borderRadius, overflow: 'hidden', backgroundColor: 'rgba(120,120,120,0.1)' }, style]}>
      <Animated.View
        style={{
          width: '100%',
          height: '100%',
          transform: [{ translateX }],
          backgroundColor: 'rgba(255,255,255,0.2)',
        }}
      />
    </View>
  );
}

export function SkeletonCard() {
  return (
    <View style={styles.card}>
      <Skeleton width={60} height={60} borderRadius={16} style={styles.avatar} />
      <View style={styles.content}>
        <Skeleton width="70%" height={18} style={styles.title} />
        <Skeleton width="50%" height={14} style={styles.subtitle} />
        <Skeleton width="40%" height={12} style={styles.text} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(120,120,120,0.05)',
    gap: 16,
  },
  avatar: {
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 8,
    justifyContent: 'center',
  },
  title: {
    borderRadius: 4,
  },
  subtitle: {
    borderRadius: 4,
  },
  text: {
    borderRadius: 4,
  },
});
