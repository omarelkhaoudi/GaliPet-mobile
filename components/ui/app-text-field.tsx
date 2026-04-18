import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

type Props = TextInputProps & {
  label: string;
  error?: string | null;
  icon?: string;
};

export function AppTextField({ label, error, style, ...rest }: Props) {
  const [isFocused, setIsFocused] = useState(false);
  const text = useThemeColor({}, 'text');
  const background = useThemeColor({}, 'background');
  const tint = useThemeColor({}, 'tint');

  const borderColor = error ? '#ef4444' : isFocused ? tint : 'rgba(120,120,120,0.2)';
  const shadowOpacity = isFocused ? 0.12 : 0.04;
  const shadowRadius = isFocused ? 16 : 8;

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: isFocused ? tint : text }]}>{label}</Text>
      <TextInput
        placeholderTextColor={'rgba(120,120,120,0.5)'}
        style={[
          styles.input,
          {
            color: text,
            backgroundColor: background,
            borderColor,
            shadowColor: tint,
            shadowOpacity,
            shadowRadius,
            elevation: isFocused ? 4 : 1,
          },
          style,
        ]}
        onFocus={(e) => {
          setIsFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setIsFocused(false);
          rest.onBlur?.(e);
        }}
        {...rest}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
    marginBottom: 2,
  },
  input: {
    height: 52,
    borderRadius: 16,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 4 },
    fontSize: 15,
    fontWeight: '500',
  },
  error: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
    marginLeft: 4,
  },
});
