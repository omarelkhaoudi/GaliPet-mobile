import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/auth-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';
import { AppTextField } from '@/components/ui/app-text-field';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function Login() {
  const router = useRouter();
  const tint = useThemeColor({}, 'tint');
  const { signIn, status } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    await signIn({ email, password });
    router.replace('/(tabs)/home' as any);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ThemedView style={styles.bg}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
          {/* Hero Section */}
          <View style={styles.hero}>
            <View style={[styles.logoCircle, { shadowColor: tint }]}>
              <Ionicons name="paw" size={48} color="#fff" />
            </View>
            <ThemedText type="title" style={styles.brand}>Gali'Pet</ThemedText>
            <ThemedText style={styles.tagline}>Your pet's wellness journey starts here</ThemedText>
          </View>

          {/* Login Card */}
          <ThemedView style={styles.card}>
            <View style={styles.cardHeader}>
              <ThemedText type="defaultSemiBold" style={styles.cardTitle}>Welcome back</ThemedText>
              <ThemedText style={styles.cardSubtitle}>Sign in to continue</ThemedText>
            </View>

            <AppTextField
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              returnKeyType="next"
            />

            <AppTextField
              label="Password"
              placeholder="Your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              returnKeyType="done"
            />

            <Pressable style={styles.forgotPassword}>
              <ThemedText style={styles.forgotText}>Forgot password?</ThemedText>
            </Pressable>

            <AppButton
              title={status === 'loading' ? 'Signing in...' : 'Sign In'}
              onPress={handleLogin}
              disabled={status === 'loading'}
              size="lg"
            />

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <ThemedText style={styles.dividerText}>or</ThemedText>
              <View style={styles.dividerLine} />
            </View>

            {/* Social Login */}
            <View style={styles.socialRow}>
              <Pressable style={[styles.socialBtn, { shadowColor: tint }]}>
                <Ionicons name="logo-google" size={22} color="#ea4335" />
              </Pressable>
              <Pressable style={[styles.socialBtn, { shadowColor: tint }]}>
                <Ionicons name="logo-apple" size={22} color="#000" />
              </Pressable>
              <Pressable style={[styles.socialBtn, { shadowColor: tint }]}>
                <Ionicons name="logo-facebook" size={22} color="#1877f2" />
              </Pressable>
            </View>
          </ThemedView>

          {/* Footer */}
          <View style={styles.footer}>
            <ThemedText style={styles.footerText}>Don't have an account?</ThemedText>
            <Pressable onPress={() => router.push('/register' as any)}>
              <ThemedText style={styles.footerLink}>Create Account</ThemedText>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
    justifyContent: 'center',
  },
  bg: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 32,
    gap: 12,
  },
  logoCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
    marginBottom: 8,
  },
  brand: {
    fontSize: 36,
    lineHeight: 40,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 15,
    opacity: 0.6,
    textAlign: 'center',
  },
  card: {
    borderRadius: 28,
    padding: 28,
    gap: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.1,
    shadowRadius: 48,
    elevation: 10,
  },
  cardHeader: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 22,
  },
  cardSubtitle: {
    fontSize: 14,
    opacity: 0.5,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginTop: -8,
  },
  forgotText: {
    fontSize: 13,
    color: '#0a7ea4',
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(120,120,120,0.2)',
  },
  dividerText: {
    fontSize: 13,
    opacity: 0.5,
    fontWeight: '500',
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  socialBtn: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.12)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 28,
  },
  footerText: {
    fontSize: 14,
    opacity: 0.6,
  },
  footerLink: {
    fontSize: 14,
    color: '#0a7ea4',
    fontWeight: '700',
  },
});