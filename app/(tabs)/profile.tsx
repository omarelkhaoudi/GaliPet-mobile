import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/auth-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';

type SettingItemProps = {
  icon: string;
  iconColor: string;
  label: string;
  value?: string;
  onPress?: () => void;
  showArrow?: boolean;
};

function SettingItem({ icon, iconColor, label, value, onPress, showArrow = true }: SettingItemProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}>
      <View style={[styles.iconBox, { backgroundColor: `${iconColor}15` }]}>
        <Ionicons name={icon as any} size={20} color={iconColor} />
      </View>
      <ThemedText style={styles.rowLabel}>{label}</ThemedText>
      {value && <ThemedText style={styles.rowValue}>{value}</ThemedText>}
      {showArrow && <Ionicons name="chevron-forward" size={18} color="rgba(120,120,120,0.4)" />}
    </Pressable>
  );
}

export default function Profile() {
  const router = useRouter();
  const { signOut, token, user } = useAuth();
  const roleLabel = user?.role === 'professional' ? 'Professional' : 'Pet Owner';
  const initial = user?.fullName?.charAt(0).toUpperCase() ?? 'J';

  return (
    <SafeAreaView style={styles.safe}>
      <ThemedView style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View>
                <ThemedText type="title" style={styles.title}>Profile</ThemedText>
                <ThemedText style={styles.subtitle}>Manage your account</ThemedText>
              </View>
              <Pressable style={styles.editBtn}>
                <Ionicons name="create-outline" size={20} color="#0a7ea4" />
              </Pressable>
            </View>
          </View>

          {/* User Card */}
          <ThemedView style={styles.userCard}>
            <View style={styles.avatar}>
              <ThemedText style={styles.avatarLetter}>{initial}</ThemedText>
            </View>
            <View style={styles.userInfo}>
              <ThemedText type="defaultSemiBold" style={styles.name}>{user?.fullName ?? 'John Doe'}</ThemedText>
              <ThemedText style={styles.email}>{user?.email ?? 'john@example.com'}</ThemedText>
              <View style={styles.badges}>
                <View style={styles.roleBadge}>
                  <Ionicons name={user?.role === 'professional' ? 'briefcase' : 'heart'} size={12} color="#0a7ea4" />
                  <ThemedText style={styles.roleText}>{roleLabel}</ThemedText>
                </View>
                <View style={styles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={12} color="#22c55e" />
                  <ThemedText style={styles.verifiedText}>Verified</ThemedText>
                </View>
              </View>
            </View>
          </ThemedView>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <ThemedText style={styles.statNumber}>12</ThemedText>
              <ThemedText style={styles.statLabel}>Bookings</ThemedText>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <ThemedText style={styles.statNumber}>4.9</ThemedText>
              <ThemedText style={styles.statLabel}>Rating</ThemedText>
            </View>
            <View style={styles.statDivider} />
            <Pressable style={styles.statBox} onPress={() => router.push('/pets' as any)}>
              <ThemedText style={styles.statNumber}>3</ThemedText>
              <ThemedText style={styles.statLabel}>Pets</ThemedText>
            </Pressable>
          </View>

          {/* Account Section */}
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>Account Settings</ThemedText>
          </View>
          <ThemedView style={styles.section}>
            <SettingItem icon="person" iconColor="#0a7ea4" label="Personal Information" value="Edit" />
            <SettingItem 
              icon="paw" 
              iconColor="#f59e0b" 
              label="My Pets" 
              value="3 pets"
              onPress={() => router.push('/pets' as any)}
            />
            <SettingItem 
              icon="heart" 
              iconColor="#ef4444" 
              label="My Favorites" 
              value="3 pros"
              onPress={() => router.push('/favorites' as any)}
            />
            <SettingItem 
              icon="star" 
              iconColor="#f59e0b" 
              label="My Reviews" 
              value="4 reviews"
              onPress={() => router.push('/reviews' as any)}
            />
            <SettingItem icon="notifications" iconColor="#8b5cf6" label="Notifications" value="On" />
            <SettingItem 
              icon="wallet" 
              iconColor="#22c55e" 
              label="Payment Methods" 
              value="2 cards"
              onPress={() => router.push('/wallet' as any)}
            />
            <SettingItem icon="lock-closed" iconColor="#ec4899" label="Privacy & Security" />
          </ThemedView>

          {/* App Section */}
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle}>App Preferences</ThemedText>
          </View>
          <ThemedView style={styles.section}>
            <SettingItem icon="globe" iconColor="#8b5cf6" label="Language" value="English" />
            <SettingItem icon="moon" iconColor="#6366f1" label="Dark Mode" value="Auto" />
            <SettingItem icon="help-circle" iconColor="#14b8a6" label="Help & Support" />
            <SettingItem icon="information-circle" iconColor="#6b7280" label="About Gali'Pet" value="v1.0" showArrow={false} />
          </ThemedView>

          {/* Logout Button */}
          <AppButton 
            title="Logout" 
            variant="secondary" 
            onPress={signOut} 
            style={styles.logoutBtn}
          />
          
          <ThemedText style={styles.version}>Gali'Pet v1.0.0</ThemedText>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
    gap: 8,
  },
  header: {
    marginBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  subtitle: {
    opacity: 0.55,
    fontSize: 15,
    marginTop: 2,
  },
  editBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(10,126,164,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 26,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
  },
  avatarLetter: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '700',
  },
  userInfo: {
    flex: 1,
    gap: 5,
  },
  name: {
    fontSize: 21,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  email: {
    opacity: 0.6,
    fontSize: 14,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(10,126,164,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  roleText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0a7ea4',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(34,197,94,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#22c55e',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 20,
    marginHorizontal: 8,
  },
  statBox: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0a7ea4',
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(120,120,120,0.15)',
  },
  sectionHeader: {
    marginTop: 16,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    opacity: 0.8,
  },
  section: {
    borderRadius: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    gap: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowPressed: {
    backgroundColor: 'rgba(120,120,120,0.04)',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  rowValue: {
    fontSize: 13,
    opacity: 0.5,
    fontWeight: '500',
    marginRight: 4,
  },
  logoutBtn: {
    marginTop: 24,
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    opacity: 0.4,
    marginTop: 16,
    fontWeight: '500',
  },
});
