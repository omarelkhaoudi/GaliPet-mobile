import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';

const SPECIALTY_COLORS: Record<string, string> = {
  'Veterinarian': '#0a7ea4',
  'Dog Walker': '#22c55e',
  'Pet Groomer': '#f59e0b',
  'Pet Trainer': '#ec4899',
  'Pet Sitter': '#8b5cf6',
};

const MOCK_PROS: Record<string, any> = {
  '1': {
    id: '1',
    name: 'Dr. Sarah Martin',
    specialty: 'Veterinarian',
    rating: 4.9,
    reviews: 127,
    bio: 'Veterinarian with 10+ years of experience. Specialized in small animal care and surgery. Passionate about pet wellness and preventive care.',
    address: '15 Rue de la Paix, 75002 Paris',
    phone: '+33 1 42 60 00 00',
    email: 'dr.martin@galipet.fr',
    availability: 'Mon-Fri: 9h-19h, Sat: 10h-14h',
    services: [
      { name: 'General Checkup', price: '€45', duration: '30 min' },
      { name: 'Vaccination', price: '€35', duration: '15 min' },
      { name: 'Emergency Visit', price: '€80', duration: '45 min' },
      { name: 'Surgery Consultation', price: '€60', duration: '45 min' },
    ],
  },
  '2': {
    id: '2',
    name: 'Marie Dubois',
    specialty: 'Pet Groomer',
    rating: 4.8,
    reviews: 89,
    bio: 'Certified pet groomer with 5 years of experience. I treat every pet like my own and ensure they look and feel their best!',
    address: '28 Avenue des Champs-Élysées, 75008 Paris',
    phone: '+33 1 42 99 00 00',
    email: 'marie@galipet.fr',
    availability: 'Tue-Sat: 9h-18h',
    services: [
      { name: 'Full Grooming', price: '€55', duration: '1h 30min' },
      { name: 'Bath & Dry', price: '€30', duration: '45 min' },
      { name: 'Nail Trimming', price: '€15', duration: '15 min' },
    ],
  },
  '3': {
    id: '3',
    name: 'John Walker',
    specialty: 'Dog Walker',
    rating: 4.7,
    reviews: 156,
    bio: 'Dog lover and experienced walker. I guarantee your dog will have a great time and come back tired and happy!',
    address: 'Mobile service - Paris area',
    phone: '+33 6 12 34 56 78',
    email: 'john@galipet.fr',
    availability: 'Every day: 8h-20h',
    services: [
      { name: '30min Walk', price: '€15', duration: '30 min' },
      { name: '1h Walk', price: '€25', duration: '1h' },
      { name: 'Group Walk', price: '€20', duration: '1h' },
    ],
  },
};

const MOCK_PRO_REVIEWS = [
  { id: '1', user: 'Alice M.', rating: 5, comment: 'Absolutely fantastic service! Dr. Martin is so caring and professional.', date: '2026-04-10', helpful: 8 },
  { id: '2', user: 'Bob L.', rating: 5, comment: 'Best vet in Paris. Highly recommended!', date: '2026-04-05', helpful: 12 },
  { id: '3', user: 'Caroline D.', rating: 4, comment: 'Great experience overall. Very professional.', date: '2026-03-28', helpful: 5 },
  { id: '4', user: 'David S.', rating: 5, comment: 'My dog loves coming here. The staff is amazing!', date: '2026-03-20', helpful: 15 },
  { id: '5', user: 'Emma W.', rating: 5, comment: 'Quick, efficient, and very kind with my cat.', date: '2026-03-15', helpful: 7 },
];

function StarRating({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <View style={styles.starRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Ionicons 
          key={star}
          name={star <= Math.round(rating) ? 'star' : 'star-outline'} 
          size={size} 
          color="#f59e0b" 
          style={{ marginRight: 2 }}
        />
      ))}
    </View>
  );
}

export default function ProDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const pro = MOCK_PROS[id as string] || MOCK_PROS['1'];
  const specialtyColor = SPECIALTY_COLORS[pro.specialty] || '#0a7ea4';
  const [activeTab, setActiveTab] = useState<'services' | 'reviews'>('services');
  const [isFavorite, setIsFavorite] = useState(false);

  const handleBook = () => {
    router.push({
      pathname: '/(tabs)/booking',
      params: { proId: pro.id }
    } as any);
  };

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
  };

  const renderReviewItem = ({ item }: { item: typeof MOCK_PRO_REVIEWS[0] }) => (
    <ThemedView style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewUser}>
          <View style={styles.userAvatar}>
            <ThemedText style={styles.userAvatarText}>{item.user.charAt(0)}</ThemedText>
          </View>
          <ThemedText type="defaultSemiBold" style={styles.userName}>{item.user}</ThemedText>
        </View>
        <View style={styles.ratingBadge}>
          <ThemedText style={styles.ratingBadgeText}>{item.rating}.0</ThemedText>
        </View>
      </View>
      <StarRating rating={item.rating} size={14} />
      <ThemedText style={styles.reviewComment}>{item.comment}</ThemedText>
      <View style={styles.reviewFooter}>
        <ThemedText style={styles.reviewDate}>{item.date}</ThemedText>
        <Pressable style={styles.helpfulBtn}>
          <Ionicons name="thumbs-up-outline" size={14} color="rgba(120,120,120,0.5)" />
          <ThemedText style={styles.helpfulText}>Helpful ({item.helpful})</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.headerBtn}>
            <Ionicons name="chevron-back" size={26} color="#0a7ea4" />
          </Pressable>
          <Pressable onPress={toggleFavorite} style={styles.headerBtn}>
            <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={24} color={isFavorite ? "#ef4444" : "#0a7ea4"} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Hero Section */}
          <View style={[styles.hero, { backgroundColor: specialtyColor }]}>
            <View style={styles.heroAvatar}>
              <ThemedText style={styles.heroAvatarText}>{pro.name.charAt(0)}</ThemedText>
            </View>
            <ThemedText style={styles.heroName}>{pro.name}</ThemedText>
            <View style={styles.heroBadge}>
              <ThemedText style={styles.heroSpecialty}>{pro.specialty}</ThemedText>
            </View>
            
            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={20} color="#fbbf24" />
                  <ThemedText style={styles.heroRating}>{pro.rating}</ThemedText>
                </View>
                <ThemedText style={styles.heroStatLabel}>{pro.reviews} reviews</ThemedText>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStat}>
                <Ionicons name="time" size={20} color="#fff" />
                <ThemedText style={styles.heroStatLabel}>{pro.availability.split(',')[0]}</ThemedText>
              </View>
            </View>
          </View>

          {/* Content */}
          <View style={styles.content}>
            {/* Bio */}
            <ThemedView style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="person" size={20} color="#0a7ea4" />
                <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>About</ThemedText>
              </View>
              <ThemedText style={styles.bio}>{pro.bio}</ThemedText>
            </ThemedView>

            {/* Contact Info */}
            <ThemedView style={styles.section}>
              <View style={styles.sectionHeader}>
                <Ionicons name="call" size={20} color="#0a7ea4" />
                <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Contact</ThemedText>
              </View>
              <View style={styles.contactRow}>
                <Ionicons name="location" size={18} color="rgba(120,120,120,0.5)" />
                <ThemedText style={styles.contactText}>{pro.address}</ThemedText>
              </View>
              <View style={styles.contactRow}>
                <Ionicons name="phone-portrait" size={18} color="rgba(120,120,120,0.5)" />
                <ThemedText style={styles.contactText}>{pro.phone}</ThemedText>
              </View>
            </ThemedView>

            {/* Tabs */}
            <View style={styles.tabs}>
              <Pressable 
                style={[styles.tab, activeTab === 'services' && styles.tabActive]}
                onPress={() => setActiveTab('services')}
              >
                <ThemedText style={[styles.tabText, activeTab === 'services' && styles.tabTextActive]}>
                  Services ({pro.services.length})
                </ThemedText>
              </Pressable>
              <Pressable 
                style={[styles.tab, activeTab === 'reviews' && styles.tabActive]}
                onPress={() => setActiveTab('reviews')}
              >
                <ThemedText style={[styles.tabText, activeTab === 'reviews' && styles.tabTextActive]}>
                  Reviews ({pro.reviews})
                </ThemedText>
              </Pressable>
            </View>

            {/* Tab Content */}
            {activeTab === 'services' ? (
              <View style={styles.servicesList}>
                {pro.services.map((service: any, idx: number) => (
                  <ThemedView key={idx} style={styles.serviceCard}>
                    <View style={styles.serviceInfo}>
                      <ThemedText type="defaultSemiBold" style={styles.serviceName}>{service.name}</ThemedText>
                      <ThemedText style={styles.serviceDuration}>{service.duration}</ThemedText>
                    </View>
                    <ThemedText type="defaultSemiBold" style={styles.servicePrice}>{service.price}</ThemedText>
                  </ThemedView>
                ))}
              </View>
            ) : (
              <FlatList
                data={MOCK_PRO_REVIEWS}
                keyExtractor={item => item.id}
                renderItem={renderReviewItem}
                scrollEnabled={false}
                contentContainerStyle={styles.reviewsList}
              />
            )}
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>

        {/* Book Button */}
        <View style={styles.footer}>
          <AppButton 
            title="Book Now" 
            onPress={handleBook}
            size="lg"
          />
        </View>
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroAvatar: {
    width: 100,
    height: 100,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroAvatarText: {
    fontSize: 42,
    fontWeight: '700',
    color: '#fff',
  },
  heroName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#fff',
  },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 8,
  },
  heroSpecialty: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    gap: 24,
  },
  heroStat: {
    alignItems: 'center',
    gap: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroRating: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  heroStatLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  heroStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  content: {
    padding: 24,
    paddingTop: 16,
  },
  section: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.1)',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
  },
  bio: {
    fontSize: 14,
    lineHeight: 22,
    opacity: 0.75,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  contactText: {
    fontSize: 14,
    opacity: 0.75,
  },
  tabs: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(120,120,120,0.05)',
  },
  tabActive: {
    backgroundColor: '#0a7ea4',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.7,
  },
  tabTextActive: {
    color: '#fff',
    opacity: 1,
  },
  servicesList: {
    gap: 12,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.1)',
  },
  serviceInfo: {
    gap: 4,
  },
  serviceName: {
    fontSize: 15,
  },
  serviceDuration: {
    fontSize: 13,
    opacity: 0.6,
  },
  servicePrice: {
    fontSize: 17,
    color: '#22c55e',
  },
  reviewsList: {
    gap: 12,
  },
  reviewCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.1)',
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewUser: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  userName: {
    fontSize: 14,
  },
  starRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  ratingBadge: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  reviewComment: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.75,
    marginBottom: 12,
  },
  reviewFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(120,120,120,0.08)',
  },
  reviewDate: {
    fontSize: 12,
    opacity: 0.5,
  },
  helpfulBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  helpfulText: {
    fontSize: 12,
    opacity: 0.5,
  },
  bottomPadding: {
    height: 100,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    paddingTop: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(120,120,120,0.1)',
  },
});
