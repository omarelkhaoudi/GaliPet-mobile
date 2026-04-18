import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/auth/auth-context';
import { PressableScale, Pulse, SlideUp } from '@/components/animations';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';

function ActionCard({ title, subtitle, icon, color, onPress, delay = 0 }: { title: string; subtitle: string; icon: string; color: string; onPress: () => void; delay?: number }) {
  const background = useThemeColor({}, 'background');

  return (
    <SlideUp delay={delay}>
      <PressableScale onPress={onPress} scale={0.97}>
        <View style={[styles.card, { backgroundColor: background }]}>
          <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
            <Ionicons name={icon as any} size={26} color={color} />
          </View>
          <View style={styles.cardContent}>
            <ThemedText type="defaultSemiBold" style={styles.cardTitle}>{title}</ThemedText>
            <ThemedText style={styles.cardSubtitle}>{subtitle}</ThemedText>
          </View>
          <Ionicons name="chevron-forward" size={20} color={color} style={{ opacity: 0.5 }} />
        </View>
      </PressableScale>
    </SlideUp>
  );
}

function StatCard({ value, label, icon, color }: { value: string; label: string; icon: string; color: string }) {
  return (
    <View style={[styles.statCard, { borderColor: `${color}25` }]}>
      <View style={[styles.statIcon, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon as any} size={20} color={color} />
      </View>
      <ThemedText style={[styles.statNumber, { color }]}>{value}</ThemedText>
      <ThemedText style={styles.statLabel}>{label}</ThemedText>
    </View>
  );
}

function ClientDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <ThemedText style={styles.greeting}>Good morning,</ThemedText>
            <ThemedText type="title" style={styles.userName}>{user?.fullName || 'Guest'}</ThemedText>
          </View>
          <PressableScale scale={0.9}>
            <View style={styles.notificationBtn}>
              <Ionicons name="notifications-outline" size={24} color="#0a7ea4" />
              <Pulse size={10} color="#ef4444" style={styles.pulseBadge}>
                <View style={styles.badge}>
                  <ThemedText style={styles.badgeText}>2</ThemedText>
                </View>
              </Pulse>
            </View>
          </PressableScale>
        </View>
      </View>

      {/* Quick Actions */}
      <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Quick Actions</ThemedText>
      <View style={styles.grid}>
        <ActionCard
          title="Find a Pro"
          subtitle="Search vets, groomers, walkers"
          icon="search"
          color="#0a7ea4"
          onPress={() => router.push('/(tabs)/search' as any)}
        />
        <ActionCard
          title="My Bookings"
          subtitle="View & manage appointments"
          icon="calendar"
          color="#22c55e"
          onPress={() => router.push('/(tabs)/booking' as any)}
        />
        <ActionCard
          title="Messages"
          subtitle="Chat with professionals"
          icon="chatbubble"
          color="#f59e0b"
          onPress={() => router.push('/(tabs)/messages' as any)}
        />
      </View>

      {/* Featured Section */}
      <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Popular Services</ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.servicesRow}>
        <Pressable style={[styles.serviceChip, { backgroundColor: '#0a7ea415' }]}>
          <Ionicons name="medical" size={20} color="#0a7ea4" />
          <ThemedText style={[styles.serviceText, { color: '#0a7ea4' }]}>Veterinary</ThemedText>
        </Pressable>
        <Pressable style={[styles.serviceChip, { backgroundColor: '#22c55e15' }]}>
          <Ionicons name="cut" size={20} color="#22c55e" />
          <ThemedText style={[styles.serviceText, { color: '#22c55e' }]}>Grooming</ThemedText>
        </Pressable>
        <Pressable style={[styles.serviceChip, { backgroundColor: '#f59e0b15' }]}>
          <Ionicons name="walk" size={20} color="#f59e0b" />
          <ThemedText style={[styles.serviceText, { color: '#f59e0b' }]}>Walking</ThemedText>
        </Pressable>
        <Pressable style={[styles.serviceChip, { backgroundColor: '#ec489915' }]}>
          <Ionicons name="school" size={20} color="#ec4899" />
          <ThemedText style={[styles.serviceText, { color: '#ec4899' }]}>Training</ThemedText>
        </Pressable>
        <Pressable style={[styles.serviceChip, { backgroundColor: '#8b5cf615' }]}>
          <Ionicons name="home" size={20} color="#8b5cf6" />
          <ThemedText style={[styles.serviceText, { color: '#8b5cf6' }]}>Sitting</ThemedText>
        </Pressable>
      </ScrollView>

      {/* Quick Book - Favorites */}
      <View style={styles.favoritesHeader}>
        <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Quick Book</ThemedText>
        <Pressable onPress={() => router.push('/favorites' as any)}>
          <ThemedText style={styles.seeAllText}>See All</ThemedText>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.favoritesRow}>
        {[
          { id: '1', name: 'Dr. Sarah Martin', specialty: 'Veterinarian', color: '#0a7ea4', icon: 'medical' },
          { id: '2', name: 'Marie Dubois', specialty: 'Pet Groomer', color: '#f59e0b', icon: 'cut' },
          { id: '3', name: 'John Walker', specialty: 'Dog Walker', color: '#22c55e', icon: 'walk' },
        ].map((pro) => (
          <Pressable 
            key={pro.id} 
            style={[styles.favoriteChip, { backgroundColor: `${pro.color}10` }]}
            onPress={() => router.push({ pathname: '/(tabs)/booking', params: { proId: pro.id } } as any)}
          >
            <View style={[styles.favAvatar, { backgroundColor: pro.color }]}>
              <Ionicons name={pro.icon as any} size={18} color="#fff" />
            </View>
            <View style={styles.favInfo}>
              <ThemedText type="defaultSemiBold" style={styles.favName}>{pro.name}</ThemedText>
              <ThemedText style={[styles.favSpecialty, { color: pro.color }]}>{pro.specialty}</ThemedText>
            </View>
            <View style={[styles.bookBadge, { backgroundColor: pro.color }]}>
              <ThemedText style={styles.bookBadgeText}>Book</ThemedText>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </>
  );
}

function ProDashboard() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <ThemedText style={styles.greeting}>Welcome back,</ThemedText>
            <ThemedText type="title" style={styles.userName}>Dr. {user?.fullName || 'Pro'}</ThemedText>
          </View>
          <Pressable style={styles.notificationBtn}>
            <Ionicons name="notifications-outline" size={24} color="#0a7ea4" />
            <View style={styles.badge}>
              <ThemedText style={styles.badgeText}>3</ThemedText>
            </View>
          </Pressable>
        </View>
      </View>

      {/* Stats */}
      <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Today's Overview</ThemedText>
      <View style={styles.statsRow}>
        <StatCard value="12" label="Bookings" icon="calendar" color="#0a7ea4" />
        <StatCard value="4.9" label="Rating" icon="star" color="#f59e0b" />
        <StatCard value="156" label="Clients" icon="people" color="#22c55e" />
      </View>

      {/* Quick Actions */}
      <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Manage</ThemedText>
      <View style={styles.grid}>
        <ActionCard
          title="Bookings"
          subtitle="View & respond to requests"
          icon="calendar"
          color="#0a7ea4"
          onPress={() => router.push('/(tabs)/booking' as any)}
        />
        <ActionCard
          title="Messages"
          subtitle="Reply to client inquiries"
          icon="chatbubble"
          color="#22c55e"
          onPress={() => router.push('/(tabs)/messages' as any)}
        />
        <ActionCard
          title="Reviews"
          subtitle="See client feedback"
          icon="star"
          color="#f59e0b"
          onPress={() => {}}
        />
        <ActionCard
          title="Schedule"
          subtitle="Set your availability"
          icon="time"
          color="#ec4899"
          onPress={() => {}}
        />
      </View>
    </>
  );
}

export default function Home() {
  const { user } = useAuth();
  const isProfessional = user?.role === 'professional';

  return (
    <SafeAreaView style={styles.safe}>
      <ThemedView style={styles.container}>
        {isProfessional ? <ProDashboard /> : <ClientDashboard />}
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
    padding: 24,
    gap: 20,
  },
  header: {
    marginBottom: 4,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 15,
    opacity: 0.6,
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  notificationBtn: {
    position: 'relative',
    padding: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(10,126,164,0.08)',
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#ef4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 18,
    marginTop: 8,
    marginBottom: 4,
  },
  grid: {
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 24,
    elevation: 4,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardContent: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: 16,
  },
  cardSubtitle: {
    fontSize: 13,
    opacity: 0.6,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
    textAlign: 'center',
  },
  servicesRow: {
    gap: 10,
    paddingRight: 24,
  },
  serviceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  serviceText: {
    fontSize: 14,
    fontWeight: '600',
  },
  favoritesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  seeAllText: {
    color: '#0a7ea4',
    fontWeight: '600',
    fontSize: 14,
  },
  favoritesRow: {
    gap: 12,
    paddingRight: 24,
  },
  favoriteChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: 20,
    minWidth: 240,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  favAvatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  favInfo: {
    flex: 1,
    gap: 2,
  },
  favName: {
    fontSize: 14,
  },
  favSpecialty: {
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.8,
  },
  bookBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  bookBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  pulseBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
  },
});
