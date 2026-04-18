import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/auth-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';
import { AppTextField } from '@/components/ui/app-text-field';
import { useThemeColor } from '@/hooks/use-theme-color';

type UserRole = 'client' | 'professional';

function RoleCard({ role, selected, icon, title, subtitle, onPress }: {
  role: string;
  selected: boolean;
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.roleCard, selected && styles.roleCardActive]}
    >
      <View style={[styles.roleIcon, selected && styles.roleIconActive]}>
        <Ionicons name={icon as any} size={24} color={selected ? '#fff' : '#0a7ea4'} />
      </View>
      <ThemedText style={[styles.roleCardTitle, selected && styles.roleCardTitleActive]}>
        {title}
      </ThemedText>
      <ThemedText style={[styles.roleCardSubtitle, selected && styles.roleCardSubtitleActive]}>
        {subtitle}
      </ThemedText>
      {selected && (
        <View style={styles.checkBadge}>
          <Ionicons name="checkmark-circle" size={20} color="#fff" />
        </View>
      )}
    </Pressable>
  );
}

export default function Register() {
  const router = useRouter();
  const tint = useThemeColor({}, 'tint');
  const { signIn, status } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('client');
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    const okName = fullName.trim().length >= 2;
    const okEmail = email.trim().includes('@');
    const okPassword = password.length >= 6;
    const okConfirm = confirmPassword.length >= 6 && confirmPassword === password;
    return okName && okEmail && okPassword && okConfirm;
  }, [fullName, email, password, confirmPassword]);

  const handleRegister = async () => {
    try {
      setError(null);

      if (!canSubmit) {
        setError('Please fill all fields correctly.');
        return;
      }

      await signIn({ email: email.trim(), password, role });
      router.replace('/(tabs)/home' as any);
    } catch (e: any) {
      setError(e?.message ?? 'Registration failed');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ThemedView style={styles.bg}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Header */}
            <View style={styles.header}>
              <Pressable onPress={() => router.back()} style={styles.backBtn}>
                <Ionicons name="chevron-back" size={28} color="#0a7ea4" />
              </Pressable>
            </View>

            {/* Hero */}
            <View style={styles.hero}>
              <View style={[styles.logoCircle, { shadowColor: tint }]}>
                <Ionicons name="paw" size={40} color="#fff" />
              </View>
              <ThemedText type="title" style={styles.brand}>Create Account</ThemedText>
              <ThemedText style={styles.tagline}>Join our community of pet lovers</ThemedText>
            </View>

            {/* Form Card */}
            <ThemedView style={styles.card}>
              {/* Role Selection */}
              <View style={styles.roleSection}>
                <ThemedText style={styles.sectionTitle}>I want to</ThemedText>
                <View style={styles.roleCards}>
                  <RoleCard
                    role="client"
                    selected={role === 'client'}
                    icon="heart"
                    title="Find Services"
                    subtitle="Book vets, groomers & more"
                    onPress={() => setRole('client')}
                  />
                  <RoleCard
                    role="professional"
                    selected={role === 'professional'}
                    icon="briefcase"
                    title="Offer Services"
                    subtitle="Grow your pet business"
                    onPress={() => setRole('professional')}
                  />
                </View>
              </View>

              <View style={styles.divider} />

              {/* Form Fields */}
              <AppTextField
                label="Full name"
                placeholder="Your name"
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />

              <AppTextField
                label="Email"
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <AppTextField
                label="Password"
                placeholder="Min 6 characters"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />

              <AppTextField
                label="Confirm password"
                placeholder="Repeat your password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
              />

              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={18} color="#ef4444" />
                  <ThemedText style={styles.errorText}>{error}</ThemedText>
                </View>
              ) : null}

              <AppButton
                title={status === 'loading' ? 'Creating account...' : 'Create Account'}
                onPress={handleRegister}
                disabled={status === 'loading' || !canSubmit}
                size="lg"
              />

              {/* Terms */}
              <ThemedText style={styles.terms}>
                By signing up, you agree to our{' '}
                <ThemedText style={styles.termsLink}>Terms</ThemedText> and{' '}
                <ThemedText style={styles.termsLink}>Privacy Policy</ThemedText>
              </ThemedText>
            </ThemedView>

            {/* Footer */}
            <View style={styles.footer}>
              <ThemedText style={styles.footerText}>Already have an account?</ThemedText>
              <Pressable onPress={() => router.replace('/login' as any)}>
                <ThemedText style={styles.footerLink}>Sign In</ThemedText>
              </Pressable>
            </View>
          </ScrollView>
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
  },
  bg: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  scrollContent: {
    paddingTop: 12,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backBtn: {
    padding: 4,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 28,
    gap: 10,
  },
  logoCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 4,
  },
  brand: {
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 15,
    opacity: 0.55,
    textAlign: 'center',
  },
  card: {
    borderRadius: 28,
    padding: 26,
    gap: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.08,
    shadowRadius: 40,
    elevation: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
    opacity: 0.9,
  },
  roleSection: {
    gap: 4,
  },
  roleCards: {
    flexDirection: 'row',
    gap: 12,
  },
  roleCard: {
    flex: 1,
    borderRadius: 22,
    padding: 18,
    borderWidth: 2,
    borderColor: 'rgba(120,120,120,0.12)',
    backgroundColor: 'transparent',
    alignItems: 'center',
    gap: 10,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  roleCardActive: {
    borderColor: '#0a7ea4',
    backgroundColor: '#0a7ea4',
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(10,126,164,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  roleIconActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  roleCardTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  roleCardTitleActive: {
    color: '#fff',
  },
  roleCardSubtitle: {
    fontSize: 12,
    opacity: 0.6,
    textAlign: 'center',
  },
  roleCardSubtitleActive: {
    color: 'rgba(255,255,255,0.8)',
  },
  checkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(120,120,120,0.12)',
    marginVertical: 4,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239,68,68,0.08)',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.15)',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  terms: {
    fontSize: 12,
    opacity: 0.5,
    textAlign: 'center',
    lineHeight: 18,
  },
  termsLink: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 24,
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