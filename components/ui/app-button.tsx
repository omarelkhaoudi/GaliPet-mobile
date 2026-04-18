import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

type Props = PressableProps & {
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
};

export function AppButton({ title, variant = 'primary', size = 'md', disabled, style, ...rest }: Props) {
  const tint = useThemeColor({}, 'tint');
  const background = useThemeColor({}, 'background');
  const text = useThemeColor({}, 'text');

  const getColors = () => {
    switch (variant) {
      case 'primary':
        return { bg: tint, border: tint, text: '#fff', shadow: tint };
      case 'secondary':
        return { bg: `${tint}15`, border: 'transparent', text: tint, shadow: 'transparent' };
      case 'outline':
        return { bg: 'transparent', border: tint, text: tint, shadow: 'transparent' };
      case 'ghost':
        return { bg: 'transparent', border: 'transparent', text: text, shadow: 'transparent' };
    }
  };

  const getSize = () => {
    switch (size) {
      case 'sm': return { height: 36, fontSize: 14, radius: 10 };
      case 'md': return { height: 48, fontSize: 16, radius: 16 };
      case 'lg': return { height: 56, fontSize: 17, radius: 18 };
    }
  };

  const colors = getColors();
  const sizeStyles = getSize();

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        {
          height: sizeStyles.height,
          borderRadius: sizeStyles.radius,
          backgroundColor: disabled ? `${tint}50` : colors.bg,
          borderColor: colors.border,
          shadowColor: colors.shadow,
          opacity: disabled ? 0.6 : pressed ? 0.9 : 1,
          transform: pressed ? [{ scale: 0.96 }] : [{ scale: 1 }],
        },
        style as any,
      ]}
      {...rest}
    >
      <Text style={[styles.title, { color: colors.text, fontSize: sizeStyles.fontSize }]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  title: {
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
