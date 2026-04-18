import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type Professional = {
  id: string;
  name: string;
  specialty: string;
  distance: number; // km
  rating: number;
  reviews: number;
  location: { lat: number; lng: number };
};

// Mock data - professionals near Paris
const MOCK_PROFESSIONALS: Professional[] = [
  { id: '1', name: 'Dr. Sarah Martin', specialty: 'Veterinarian', distance: 0.8, rating: 4.9, reviews: 128, location: { lat: 48.86, lng: 2.35 } },
  { id: '2', name: 'John Walker', specialty: 'Dog Walker', distance: 1.2, rating: 4.7, reviews: 89, location: { lat: 48.87, lng: 2.33 } },
  { id: '3', name: 'Marie Dubois', specialty: 'Pet Groomer', distance: 2.1, rating: 4.8, reviews: 156, location: { lat: 48.85, lng: 2.37 } },
  { id: '4', name: 'Pierre Leroy', specialty: 'Pet Trainer', distance: 3.5, rating: 4.6, reviews: 72, location: { lat: 48.88, lng: 2.30 } },
  { id: '5', name: 'Dr. Ahmed Hassan', specialty: 'Veterinarian', distance: 4.2, rating: 4.9, reviews: 203, location: { lat: 48.84, lng: 2.40 } },
  { id: '6', name: 'Sophie Bernard', specialty: 'Pet Sitter', distance: 5.1, rating: 4.8, reviews: 45, location: { lat: 48.89, lng: 2.28 } },
  { id: '7', name: 'Lucas Petit', specialty: 'Dog Walker', distance: 6.3, rating: 4.5, reviews: 67, location: { lat: 48.82, lng: 2.42 } },
  { id: '8', name: 'Emma Richard', specialty: 'Pet Groomer', distance: 7.8, rating: 4.9, reviews: 112, location: { lat: 48.90, lng: 2.25 } },
];

const SPECIALTIES = [
  { label: 'All', icon: 'apps' },
  { label: 'Veterinarian', icon: 'medical' },
  { label: 'Dog Walker', icon: 'walk' },
  { label: 'Pet Groomer', icon: 'cut' },
  { label: 'Pet Trainer', icon: 'school' },
  { label: 'Pet Sitter', icon: 'home' },
];

const SPECIALTY_COLORS: Record<string, string> = {
  'Veterinarian': '#0a7ea4',
  'Dog Walker': '#22c55e',
  'Pet Groomer': '#f59e0b',
  'Pet Trainer': '#ec4899',
  'Pet Sitter': '#8b5cf6',
};

function ProfessionalCard({ pro, onPress }: { pro: Professional; onPress: () => void }) {
  const specialtyColor = SPECIALTY_COLORS[pro.specialty] || '#0a7ea4';
  
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
      <View style={styles.cardRow}>
        {/* Avatar */}
        <View style={[styles.avatar, { backgroundColor: `${specialtyColor}15` }]}>
          <ThemedText style={[styles.avatarText, { color: specialtyColor }]}>{pro.name.charAt(0)}</ThemedText>
        </View>
        
        {/* Info */}
        <View style={styles.cardInfo}>
          <ThemedText type="defaultSemiBold" style={styles.name}>{pro.name}</ThemedText>
          <View style={styles.specialtyRow}>
            <View style={[styles.specialtyBadge, { backgroundColor: `${specialtyColor}15` }]}>
              <ThemedText style={[styles.specialtyText, { color: specialtyColor }]}>{pro.specialty}</ThemedText>
            </View>
          </View>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#f59e0b" />
            <ThemedText style={styles.rating}>{pro.rating}</ThemedText>
            <ThemedText style={styles.reviews}>({pro.reviews})</ThemedText>
          </View>
        </View>
        
        {/* Distance */}
        <View style={styles.rightSection}>
          <View style={[styles.distanceBadge, { backgroundColor: `${specialtyColor}15` }]}>
            <Ionicons name="location" size={12} color={specialtyColor} />
            <ThemedText style={[styles.distanceText, { color: specialtyColor }]}>{pro.distance} km</ThemedText>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#0a7ea4" style={{ opacity: 0.4 }} />
        </View>
      </View>
    </Pressable>
  );
}

export default function Search() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Simulate getting user location
  useEffect(() => {
    // Mock user location (Paris center)
    setTimeout(() => {
      setUserLocation({ lat: 48.8566, lng: 2.3522 });
    }, 1000);
  }, []);

  const filteredProfessionals = useMemo(() => {
    let result = MOCK_PROFESSIONALS;

    // Filter by specialty
    if (selectedSpecialty !== 'All') {
      result = result.filter(p => p.specialty === selectedSpecialty);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.specialty.toLowerCase().includes(query)
      );
    }

    // Sort by distance (closest first)
    return result.sort((a, b) => a.distance - b.distance);
  }, [searchQuery, selectedSpecialty]);

  return (
    <SafeAreaView style={styles.safe}>
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>Find a Pro</ThemedText>
          <ThemedText style={styles.subtitle}>Book with trusted pet professionals near you</ThemedText>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="rgba(120,120,120,0.6)" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or specialty..."
              placeholderTextColor="rgba(120,120,120,0.5)"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color="rgba(120,120,120,0.5)" />
              </Pressable>
            )}
          </View>
          <Pressable style={styles.filterBtn}>
            <Ionicons name="options-outline" size={22} color="#0a7ea4" />
          </Pressable>
        </View>

        {/* Specialty Filters */}
        <View style={styles.specialtySection}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={SPECIALTIES}
            keyExtractor={(item) => item.label}
            contentContainerStyle={styles.specialtyList}
            renderItem={({ item }) => {
              const isActive = selectedSpecialty === item.label;
              const color = item.label === 'All' ? '#0a7ea4' : SPECIALTY_COLORS[item.label] || '#0a7ea4';
              return (
                <Pressable
                  onPress={() => setSelectedSpecialty(item.label)}
                  style={[
                    styles.specialtyChip,
                    isActive && { backgroundColor: color, borderColor: color },
                  ]}
                >
                  <Ionicons name={item.icon as any} size={16} color={isActive ? '#fff' : color} />
                  <ThemedText style={[styles.specialtyChipText, isActive && { color: '#fff' }]}>
                    {item.label}
                  </ThemedText>
                </Pressable>
              );
            }}
          />
        </View>

        <View style={styles.resultsHeader}>
          <ThemedText type="defaultSemiBold" style={styles.resultsTitle}>
            {filteredProfessionals.length} professionals found
          </ThemedText>
          {userLocation && (
            <ThemedText style={styles.locationText}>📍 Near you</ThemedText>
          )}
        </View>

        <FlatList
          data={filteredProfessionals}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.resultsList}
          renderItem={({ item }) => (
            <ProfessionalCard
              pro={item}
              onPress={() => router.push({ pathname: `/pro/${item.id}`, params: { id: item.id } } as any)}
            />
          )}
          ListEmptyComponent={
            <ThemedView style={styles.emptyCard}>
              <ThemedText style={styles.emptyText}>No professionals found</ThemedText>
              <ThemedText style={styles.emptySubtext}>Try adjusting your search</ThemedText>
            </ThemedView>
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
    padding: 24,
    gap: 16,
  },
  header: {
    gap: 6,
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  subtitle: {
    opacity: 0.6,
    fontSize: 15,
  },
  searchContainer: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(120,120,120,0.08)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  filterBtn: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: 'rgba(10,126,164,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  specialtySection: {
    marginTop: 4,
  },
  specialtyList: {
    gap: 10,
    paddingRight: 24,
  },
  specialtyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.12)',
    backgroundColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  specialtyChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  resultsTitle: {
    fontSize: 16,
  },
  locationText: {
    fontSize: 13,
    opacity: 0.6,
  },
  resultsList: {
    gap: 12,
    paddingBottom: 20,
  },
  card: {
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    backgroundColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
  },
  cardInfo: {
    flex: 1,
    gap: 5,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
  },
  specialtyRow: {
    flexDirection: 'row',
  },
  specialtyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  specialtyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 2,
  },
  reviews: {
    fontSize: 12,
    opacity: 0.5,
  },
  rightSection: {
    alignItems: 'flex-end',
    gap: 8,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 20,
    padding: 32,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.15)',
    alignItems: 'center',
    gap: 10,
    marginTop: 40,
  },
  emptyText: {
    fontSize: 17,
    fontWeight: '700',
    opacity: 0.8,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.5,
    textAlign: 'center',
  },
});
