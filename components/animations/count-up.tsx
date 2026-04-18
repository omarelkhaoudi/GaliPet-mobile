import { useEffect, useRef, useState } from 'react';
import { Animated, TextStyle } from 'react-native';
import { ThemedText } from '../themed-text';

interface CountUpProps {
  end: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  style?: TextStyle;
  type?: 'default' | 'title' | 'defaultSemiBold' | 'subtitle' | 'link';
}

export function CountUp({ 
  end, 
  duration = 1500, 
  prefix = '', 
  suffix = '',
  style,
  type = 'default'
}: CountUpProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(animatedValue, {
      toValue: end,
      duration,
      useNativeDriver: true,
    });

    const listener = animatedValue.addListener(({ value }) => {
      setDisplayValue(Math.round(value));
    });

    animation.start();

    return () => {
      animatedValue.removeListener(listener);
      animatedValue.setValue(0);
    };
  }, [end, duration]);

  return (
    <ThemedText type={type} style={style}>
      {prefix}{displayValue}{suffix}
    </ThemedText>
  );
}
