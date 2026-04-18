import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';

type Review = {
  id: string;
  professionalId: string;
  professionalName: string;
  professionalAvatar?: string;
  service: string;
  petName: string;
  rating: number;
  comment: string;
  date: string;
  photos?: string[];
  helpfulCount: number;
  isHelpful?: boolean;
};

const MOCK_REVIEWS: Review[] = [
  {
    id: '1',
    professionalId: '1',
    professionalName: 'Dr. Sarah Martin',
    service: 'General Checkup',
    petName: 'Rex',
    rating: 5,
    comment: 'Dr. Martin was absolutely amazing with Rex! She took the time to explain everything and was so gentle with him. The clinic is clean and modern. Highly recommend!',
    date: '2026-04-15',
    helpfulCount: 12,
    isHelpful: true,
  },
  {
    id: '2',
    professionalId: '2',
    professionalName: 'Marie Dubois',
    service: 'Full Grooming',
    petName: 'Luna',
    rating: 5,
    comment: 'Luna came back looking like a princess! Marie did an incredible job with her coat. Will definitely book again.',
    date: '2026-04-10',
    helpfulCount: 8,
  },
  {
    id: '3',
    professionalId: '3',
    professionalName: 'John Walker',
    service: '1h Walk',
    petName: 'Rex',
    rating: 4,
    comment: 'John is reliable and Rex loves his walks. Only giving 4 stars because he was 10 minutes late once, but otherwise great service.',
    date: '2026-04-05',
    helpfulCount: 5,
  },
  {
    id: '4',
    professionalId: '1',
    professionalName: 'Dr. Sarah Martin',
    service: 'Vaccination',
    petName: 'Pip',
    rating: 5,
    comment: 'Very professional and quick. Pip was handled with care.',
    date: '2026-03-28',
    helpfulCount: 3,
  },
];

const PENDING_REVIEWS = [
  { id: 'p1', professionalName: 'Marie Dubois', service: 'Bath & Dry', petName: 'Rex', date: '2026-04-16', professionalAvatar: 'M' },
  { id: 'p2', professionalName: 'John Walker', service: '30min Walk', petName: 'Luna', date: '2026-04-14', professionalAvatar: 'J' },
];

function StarRating({ rating, size = 16, interactive = false, onRate }: { rating: number; size?: number; interactive?: boolean; onRate?: (r: number) => void }) {
  return (
    <View style={styles.starContainer}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable 
          key={star} 
          onPress={() => interactive && onRate?.(star)}
          disabled={!interactive}
        >
          <Ionicons 
            name={star <= rating ? 'star' : 'star-outline'} 
            size={size} 
            color={star <= rating ? '#f59e0b' : 'rgba(120,120,120,0.3)'} 
          />
        </Pressable>
      ))}
    </View>
  );
}

export default function Reviews() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'my-reviews' | 'pending'>('my-reviews');
  const [reviews, setReviews] = useState(MOCK_REVIEWS);
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [selectedPendingReview, setSelectedPendingReview] = useState<typeof PENDING_REVIEWS[0] | null>(null);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');

  const toggleHelpful = (reviewId: string) => {
    setReviews(prev => prev.map(r => 
      r.id === reviewId 
        ? { ...r, isHelpful: !r.isHelpful, helpfulCount: r.isHelpful ? r.helpfulCount - 1 : r.helpfulCount + 1 }
        : r
    ));
  };

  const openWriteReview = (pending: typeof PENDING_REVIEWS[0]) => {
    setSelectedPendingReview(pending);
    setNewRating(0);
    setNewComment('');
    setShowWriteReview(true);
  };

  const submitReview = () => {
    if (newRating === 0) return;
    
    const review: Review = {
      id: Date.now().toString(),
      professionalId: 'new',
      professionalName: selectedPendingReview!.professionalName,
      service: selectedPendingReview!.service,
      petName: selectedPendingReview!.petName,
      rating: newRating,
      comment: newComment,
      date: new Date().toISOString().split('T')[0],
      helpfulCount: 0,
    };
    
    setReviews([review, ...reviews]);
    setShowWriteReview(false);
    setSelectedPendingReview(null);
  };

  const renderReviewCard = ({ item }: { item: Review }) => (
    <ThemedView style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.proInfo}>
          <View style={styles.proAvatar}>
            <ThemedText style={styles.proAvatarText}>{item.professionalName.charAt(0)}</ThemedText>
          </View>
          <View>
            <ThemedText type="defaultSemiBold" style={styles.proName}>{item.professionalName}</ThemedText>
            <ThemedText style={styles.serviceText}>{item.service} • {item.petName}</ThemedText>
          </View>
        </View>
        <View style={styles.ratingBadge}>
          <ThemedText style={styles.ratingText}>{item.rating}.0</ThemedText>
          <Ionicons name="star" size={12} color="#fff" />
        </View>
      </View>

      <StarRating rating={item.rating} size={18} />

      <ThemedText style={styles.reviewComment}>{item.comment}</ThemedText>

      <View style={styles.reviewFooter}>
        <ThemedText style={styles.reviewDate}>{item.date}</ThemedText>
        <Pressable 
          style={[styles.helpfulBtn, item.isHelpful && styles.helpfulBtnActive]}
          onPress={() => toggleHelpful(item.id)}
        >
          <Ionicons 
            name={item.isHelpful ? "thumbs-up" : "thumbs-up-outline"} 
            size={16} 
            color={item.isHelpful ? "#0a7ea4" : "rgba(120,120,120,0.5)"} 
          />
          <ThemedText style={[styles.helpfulText, item.isHelpful && styles.helpfulTextActive]}>
            Helpful ({item.helpfulCount})
          </ThemedText>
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
            <ThemedText type="title" style={styles.title}>Reviews</ThemedText>
            <ThemedText style={styles.subtitle}>{reviews.length} reviews written</ThemedText>
          </View>
          <View style={styles.ratingSummary}>
            <ThemedText type="defaultSemiBold" style={styles.avgRating}>
              {(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)}
            </ThemedText>
            <StarRating rating={Math.round(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length)} size={14} />
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <Pressable 
            style={[styles.tab, activeTab === 'my-reviews' && styles.tabActive]}
            onPress={() => setActiveTab('my-reviews')}
          >
            <ThemedText style={[styles.tabText, activeTab === 'my-reviews' && styles.tabTextActive]}>
              My Reviews
            </ThemedText>
            <View style={[styles.tabBadge, activeTab === 'my-reviews' && styles.tabBadgeActive]}>
              <ThemedText style={[styles.tabBadgeText, activeTab === 'my-reviews' && styles.tabBadgeTextActive]}>
                {reviews.length}
              </ThemedText>
            </View>
          </Pressable>
          <Pressable 
            style={[styles.tab, activeTab === 'pending' && styles.tabActive]}
            onPress={() => setActiveTab('pending')}
          >
            <ThemedText style={[styles.tabText, activeTab === 'pending' && styles.tabTextActive]}>
              Pending
            </ThemedText>
            <View style={[styles.tabBadge, activeTab === 'pending' && styles.tabBadgeActive]}>
              <ThemedText style={[styles.tabBadgeText, activeTab === 'pending' && styles.tabBadgeTextActive]}>
                {PENDING_REVIEWS.length}
              </ThemedText>
            </View>
          </Pressable>
        </View>

        {/* Content */}
        {activeTab === 'my-reviews' ? (
          <FlatList
            data={reviews}
            keyExtractor={item => item.id}
            renderItem={renderReviewCard}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <ScrollView style={styles.pendingList} showsVerticalScrollIndicator={false}>
            <ThemedText style={styles.pendingTitle}>Rate your recent experiences</ThemedText>
            {PENDING_REVIEWS.map((pending) => (
              <ThemedView key={pending.id} style={styles.pendingCard}>
                <View style={styles.pendingHeader}>
                  <View style={styles.proAvatar}>
                    <ThemedText style={styles.proAvatarText}>{pending.professionalAvatar}</ThemedText>
                  </View>
                  <View style={styles.pendingInfo}>
                    <ThemedText type="defaultSemiBold" style={styles.proName}>{pending.professionalName}</ThemedText>
                    <ThemedText style={styles.serviceText}>{pending.service} • {pending.petName}</ThemedText>
                    <ThemedText style={styles.pendingDate}>{pending.date}</ThemedText>
                  </View>
                </View>
                <AppButton 
                  title="Write Review" 
                  size="sm" 
                  onPress={() => openWriteReview(pending)}
                  style={styles.writeReviewBtn}
                />
              </ThemedView>
            ))}
          </ScrollView>
        )}

        {/* Write Review Modal */}
        {showWriteReview && selectedPendingReview && (
          <View style={styles.modalOverlay}>
            <ThemedView style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Pressable onPress={() => setShowWriteReview(false)}>
                  <Ionicons name="close" size={24} color="#0a7ea4" />
                </Pressable>
                <ThemedText type="defaultSemiBold" style={styles.modalTitle}>Write Review</ThemedText>
                <View style={{ width: 24 }} />
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalProInfo}>
                  <View style={styles.proAvatar}>
                    <ThemedText style={styles.proAvatarText}>{selectedPendingReview.professionalName.charAt(0)}</ThemedText>
                  </View>
                  <View>
                    <ThemedText type="defaultSemiBold">{selectedPendingReview.professionalName}</ThemedText>
                    <ThemedText style={styles.serviceText}>{selectedPendingReview.service} • {selectedPendingReview.petName}</ThemedText>
                  </View>
                </View>

                <ThemedText style={styles.ratingLabel}>How was your experience?</ThemedText>
                <View style={styles.interactiveStars}>
                  <StarRating rating={newRating} size={40} interactive onRate={setNewRating} />
                </View>
                <ThemedText style={styles.ratingHint}>
                  {newRating === 5 ? 'Excellent!' : newRating === 4 ? 'Very Good' : newRating === 3 ? 'Good' : newRating === 2 ? 'Fair' : newRating === 1 ? 'Poor' : 'Tap to rate'}
                </ThemedText>

                <ThemedText style={styles.commentLabel}>Tell us more (optional)</ThemedText>
                <TextInput
                  style={styles.commentInput}
                  placeholder="Share details of your own experience..."
                  placeholderTextColor="rgba(120,120,120,0.4)"
                  multiline
                  numberOfLines={4}
                  value={newComment}
                  onChangeText={setNewComment}
                />

                <AppButton 
                  title="Submit Review" 
                  onPress={submitReview}
                  disabled={newRating === 0}
                  size="lg"
                  style={styles.submitBtn}
                />
              </ScrollView>
            </ThemedView>
          </View>
        )}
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
  ratingSummary: {
    alignItems: 'center',
    backgroundColor: 'rgba(245,158,11,0.1)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
  },
  avgRating: {
    fontSize: 24,
    color: '#f59e0b',
    marginBottom: 4,
  },
  starContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 16,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.15)',
  },
  tabActive: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
  tabBadge: {
    backgroundColor: 'rgba(120,120,120,0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    minWidth: 22,
    alignItems: 'center',
  },
  tabBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  tabBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  tabBadgeTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 24,
    paddingTop: 8,
    gap: 16,
  },
  reviewCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.12)',
    marginBottom: 16,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  proInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  proAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  proAvatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  proName: {
    fontSize: 15,
  },
  serviceText: {
    fontSize: 13,
    opacity: 0.6,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#f59e0b',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  ratingText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  reviewComment: {
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
    opacity: 0.8,
  },
  reviewFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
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
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  helpfulBtnActive: {
    backgroundColor: 'rgba(10,126,164,0.08)',
  },
  helpfulText: {
    fontSize: 12,
    opacity: 0.6,
  },
  helpfulTextActive: {
    color: '#0a7ea4',
    fontWeight: '600',
  },
  pendingList: {
    padding: 24,
    paddingTop: 8,
  },
  pendingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  pendingCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.12)',
    marginBottom: 16,
  },
  pendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  pendingInfo: {
    flex: 1,
    gap: 2,
  },
  pendingDate: {
    fontSize: 12,
    opacity: 0.5,
    marginTop: 4,
  },
  writeReviewBtn: {
    marginTop: 8,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 20,
    paddingHorizontal: 24,
    paddingBottom: 40,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 18,
  },
  modalProInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(120,120,120,0.1)',
  },
  ratingLabel: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 16,
  },
  interactiveStars: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 12,
  },
  ratingHint: {
    textAlign: 'center',
    fontSize: 15,
    opacity: 0.6,
    marginBottom: 24,
  },
  commentLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  commentInput: {
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.15)',
    borderRadius: 16,
    padding: 16,
    fontSize: 15,
    height: 120,
    textAlignVertical: 'top',
    marginBottom: 24,
  },
  submitBtn: {
    marginTop: 8,
  },
});
