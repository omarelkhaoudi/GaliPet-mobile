import { useEffect } from 'react';
import { Animated, ViewStyle } from 'react-native';

interface StaggerListProps {
  children: React.ReactNode[];
  staggerDelay?: number;
  initialDelay?: number;
  style?: ViewStyle;
}

export function StaggerList({ 
  children, 
  staggerDelay = 100, 
  initialDelay = 0,
  style 
}: StaggerListProps) {
  const animations = children.map(() => new Animated.Value(0));

  useEffect(() => {
    const timer = setTimeout(() => {
      const animations_sequence = animations.map((anim, index) => {
        return Animated.timing(anim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
          delay: index * staggerDelay,
        });
      });

      Animated.stagger(staggerDelay, animations_sequence).start();
    }, initialDelay);

    return () => clearTimeout(timer);
  }, [children.length, staggerDelay, initialDelay]);

  const renderChildren = () => {
    return children.map((child, index) => {
      const translateY = animations[index].interpolate({
        inputRange: [0, 1],
        outputRange: [30, 0],
      });

      const opacity = animations[index].interpolate({
        inputRange: [0, 0.5, 1],
        outputRange: [0, 0.5, 1],
      });

      return (
        <Animated.View
          key={index}
          style={{
            transform: [{ translateY }],
            opacity,
          }}
        >
          {child}
        </Animated.View>
      );
    });
  };

  return (
    <Animated.View style={style}>
      {renderChildren()}
    </Animated.View>
  );
}
