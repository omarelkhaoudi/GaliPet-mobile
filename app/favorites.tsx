import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type FavoritePro = {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  distance: number;
  isAvailable: boolean;
  lastBooked?: string;
  color: string;
};

const SPECIALTY_COLORS: Record<string, string> = {
  'Veterinarian': '#0a7ea4',
  'Dog Walker': '#22c55e',
  'Pet Groomer': '#f59e0b',
  'Pet Trainer': '#ec4899',
  'Pet Sitter': '#8b5cf6',
};

const MOCK_FAVORITES: FavoritePro[] = [
  {
    id: '1',
    name: 'Dr. Sarah Martin',
    specialty: 'Veterinarian',
    rating: 4.9,
    reviews: 127,
    distance: 1.2,
    isAvailable: true,
    lastBooked: '2026-04-15',
    color: '#0a7ea4',
  },
  {
    id: '2',
    name: 'Marie Dubois',
    specialty: 'Pet Groomer',
    rating: 4.8,
    reviews: 89,
    distance: 2.5,
    isAvailable: true,
    lastBooked: '2026-04-10',
    color: '#f59e0b',
  },
  {
    id: '3',
    name: 'John Walker',
    specialty: 'Dog Walker',
    rating: 4.7,
    reviews: 156,
    distance: 0.8,
    isAvailable: false,
    lastBooked: '2026-04-05',
    color: '#22c55e',
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <View style={styles.starRow}>
      <Ionicons name="star" size={14} color="#f59e0b" />
      <ThemedText style={styles.ratingText}>{rating}</ThemedText>
      <ThemedText style={styles.reviewsText}>({rating})</ThemedText>
    </View>
  );
}

export default function Favorites() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<FavoritePro[]>(MOCK_FAVORITES);
  const [filter, setFilter] = useState<'all' | 'available'>('all');

  const filteredFavorites = filter === 'available' 
    ? favorites.filter(f => f.isAvailable)
    : favorites;

  const removeFavorite = (proId: string, proName: string) => {
    Alert.alert(
      'Remove Favorite',
      `Are you sure you want to remove ${proName} from your favorites?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => setFavorites(prev => prev.filter(f => f.id !== proId))
        },
      ]
    );
  };

  const renderFavoriteCard = ({ item }: { item: FavoritePro }) => (
    <ThemedView style={styles.card}>
      <Pressable 
        style={styles.cardContent}
        onPress={() => router.push({ pathname: `/pro/${item.id}`, params: { id: item.id } } as any)}
      >
        <View style={[styles.avatar, { backgroundColor: `${item.color}15` }]}>
          <ThemedText style={[styles.avatarText, { color: item.color }]}>{item.name.charAt(0)}</ThemedText>
          {!item.isAvailable && (
            <View style={styles.unavailableBadge}>
              <ThemedText style={styles.unavailableText}>Busy</ThemedText>
            </View>
          )}
        </View>
        
        <View style={styles.info}>
          <View style={styles.nameRow}>
            <ThemedText type="defaultSemiBold" style={styles.name}>{item.name}</ThemedText>
            <Pressable 
              onPress={(e) => {
                e.stopPropagation();
                removeFavorite(item.id, item.name);
              }}
              style={styles.heartBtn}
            >
              <Ionicons name="heart" size={22} color="#ef4444" />
            </Pressable>
          </View>
          
          <View style={styles.specialtyBadge}>
            <ThemedText style={[styles.specialtyText, { color: item.color }]}>{item.specialty}</ThemedText>
          </View>
          
          <View style={styles.statsRow}>
            <StarRating rating={item.rating} />
            <View style={styles.statDivider} />
            <View style={styles.distanceRow}>
              <Ionicons name="location" size={14} color="rgba(120,120,120,0.5)" />
              <ThemedText style={styles.distanceText}>{item.distance} km</ThemedText>
            </View>
          </View>

          {item.lastBooked && (
            <ThemedText style={styles.lastBooked}>Last booked: {item.lastBooked}</ThemedText>
          )}
        </View>
      </Pressable>

      <View style={styles.actions}>
        <Pressable 
          style={[styles.actionBtn, !item.isAvailable && styles.actionBtnDisabled]}
          onPress={() => item.isAvailable && router.push({ pathname: '/(tabs)/booking', params: { proId: item.id } } as any)}
          disabled={!item.isAvailable}
        >
          <Ionicons name="calendar" size={18} color={item.isAvailable ? '#fff' : 'rgba(120,120,120,0.5)'} />
          <ThemedText style={[styles.actionBtnText, !item.isAvailable && styles.actionBtnTextDisabled]}>
            {item.isAvailable ? 'Book Now' : 'Unavailable'}
          </ThemedText>
        </Pressable>
        
        <Pressable 
          style={styles.messageBtn}
          onPress={() => router.push('/(tabs)/messages' as any)}
        >
          <Ionicons name="chatbubble" size={18} color="#0a7ea4" />
        </Pressable>
      </View>
    </ThemedView>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <ThemedText type="title" style={styles.title}>My Favorites</ThemedText>
            <ThemedText style={styles.subtitle}>{favorites.length} saved professionals</ThemedText>
          </View>
          <Pressable style={styles.searchBtn} onPress={() => router.push('/(tabs)/search' as any)}>
            <Ionicons name="search" size={22} color="#0a7ea4" />
          </Pressable>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          <Pressable 
            style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
            onPress={() => setFilter('all')}
          >
            <ThemedText style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
              All ({favorites.length})
            </ThemedText>
          </Pressable>
          <Pressable 
            style={[styles.filterTab, filter === 'available' && styles.filterTabActive]}
            onPress={() => setFilter('available')}
          >
            <ThemedText style={[styles.filterText, filter === 'available' && styles.filterTextActive]}>
              Available Now ({favorites.filter(f => f.isAvailable).length})
            </ThemedText>
          </Pressable>
        </View>

        {/* Favorites List */}
        <FlatList
          data={filteredFavorites}
          keyExtractor={item => item.id}
          renderItem={renderFavoriteCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Ionicons name="heart-outline" size={64} color="rgba(120,120,120,0.3)" />
              <ThemedText type="defaultSemiBold" style={styles.emptyTitle}>No favorites yet</ThemedText>
              <ThemedText style={styles.emptyText}>
                Save your favorite professionals for quick access
              </ThemedText>
              <Pressable style={styles.exploreBtn} onPress={() => router.push('/(tabs)/search' as any)}>
                <ThemedText style={styles.exploreBtnText}>Explore Professionals</ThemedText>
              </Pressable>
            </View>
          }
        />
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    opacity: 0.55,
    marginTop: 4,
  },
  searchBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(10,126,164,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabs: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 16,
  },
  filterTab: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.15)',
    backgroundColor: 'transparent',
  },
  filterTabActive: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 24,
    paddingTop: 8,
    gap: 16,
  },
  card: {
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.1)',
  },
  cardContent: {
    flexDirection: 'row',
    gap: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '700',
  },
  unavailableBadge: {
    position: 'absolute',
    bottom: -4,
    backgroundColor: '#ef4444',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  unavailableText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  info: {
    flex: 1,
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 17,
  },
  heartBtn: {
    padding: 4,
  },
  specialtyBadge: {
    alignSelf: 'flex-start',
  },
  specialtyText: {
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.8,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  starRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#f59e0b',
  },
  reviewsText: {
    fontSize: 12,
    opacity: 0.5,
  },
  statDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(120,120,120,0.2)',
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distanceText: {
    fontSize: 13,
    opacity: 0.6,
  },
  lastBooked: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(120,120,120,0.08)',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0a7ea4',
    paddingVertical: 12,
    borderRadius: 12,
  },
  actionBtnDisabled: {
    backgroundColor: 'rgba(120,120,120,0.1)',
  },
  actionBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  actionBtnTextDisabled: {
    color: 'rgba(120,120,120,0.5)',
  },
  messageBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(10,126,164,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 40,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 18,
    marginTop: 8,
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.5,
    fontSize: 14,
    lineHeight: 22,
    maxWidth: 280,
  },
  exploreBtn: {
    marginTop: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: '#0a7ea4',
    borderRadius: 24,
  },
  exploreBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
