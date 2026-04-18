import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type PetType = 'dog' | 'cat' | 'bird' | 'rabbit' | 'fish' | 'other';

interface Pet {
  id: string;
  name: string;
  type: PetType;
  breed: string;
  age: number;
  weight: number;
  gender: 'male' | 'female';
  photo?: string;
  color: string;
  allergies?: string[];
  medicalNotes?: string;
  vaccinations: { name: string; date: string; nextDue?: string }[];
  lastCheckup?: string;
}

const MOCK_PETS: Pet[] = [
  {
    id: '1',
    name: 'Rex',
    type: 'dog',
    breed: 'Golden Retriever',
    age: 3,
    weight: 28,
    gender: 'male',
    color: '#f59e0b',
    allergies: ['Chicken', 'Beef'],
    medicalNotes: 'Healthy and active. Needs regular exercise.',
    vaccinations: [
      { name: 'Rabies', date: '2025-03-15', nextDue: '2026-03-15' },
      { name: 'DHPP', date: '2025-03-15', nextDue: '2026-03-15' },
    ],
    lastCheckup: '2026-01-10',
  },
  {
    id: '2',
    name: 'Luna',
    type: 'cat',
    breed: 'Persian',
    age: 2,
    weight: 4.5,
    gender: 'female',
    color: '#8b5cf6',
    vaccinations: [
      { name: 'FVRCP', date: '2025-02-20', nextDue: '2026-02-20' },
    ],
    lastCheckup: '2025-12-15',
  },
  {
    id: '3',
    name: 'Pip',
    type: 'bird',
    breed: 'Parakeet',
    age: 1,
    weight: 0.03,
    gender: 'male',
    color: '#22c55e',
    vaccinations: [],
  },
];

const PET_TYPE_ICONS: Record<PetType, any> = {
  dog: 'paw',
  cat: 'logo-octocat',
  bird: 'egg',
  rabbit: 'logo-rabbit',
  fish: 'water',
  other: 'ellipse',
};

const PET_TYPE_COLORS: Record<PetType, string> = {
  dog: '#f59e0b',
  cat: '#8b5cf6',
  bird: '#22c55e',
  rabbit: '#ec4899',
  fish: '#0a7ea4',
  other: '#6b7280',
};

const PET_TYPE_LABELS: Record<PetType, string> = {
  dog: 'Dog',
  cat: 'Cat',
  bird: 'Bird',
  rabbit: 'Rabbit',
  fish: 'Fish',
  other: 'Other',
};

function getAgeText(age: number): string {
  if (age < 1) {
    const months = Math.round(age * 12);
    return `${months} mo`;
  }
  return `${age} y`;
}

function getVaccinationStatus(pet: Pet): { status: 'up-to-date' | 'due-soon' | 'overdue'; nextVaccination?: string } {
  if (pet.vaccinations.length === 0) {
    return { status: 'up-to-date' };
  }

  const today = new Date();
  const upcomingVaccines = pet.vaccinations
    .filter(v => v.nextDue)
    .map(v => new Date(v.nextDue!))
    .sort((a, b) => a.getTime() - b.getTime());

  if (upcomingVaccines.length === 0) {
    return { status: 'up-to-date' };
  }

  const nextVaccination = upcomingVaccines[0];
  const daysUntil = Math.ceil((nextVaccination.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntil < 0) {
    return { status: 'overdue', nextVaccination: pet.vaccinations.find(v => v.nextDue === nextVaccination.toISOString().split('T')[0])?.name };
  } else if (daysUntil <= 30) {
    return { status: 'due-soon', nextVaccination: pet.vaccinations.find(v => v.nextDue === nextVaccination.toISOString().split('T')[0])?.name };
  }

  return { status: 'up-to-date' };
}

export default function Pets() {
  const router = useRouter();
  const [pets, setPets] = useState<Pet[]>(MOCK_PETS);
  const [selectedFilter, setSelectedFilter] = useState<PetType | 'all'>('all');

  const filteredPets = selectedFilter === 'all' 
    ? pets 
    : pets.filter(p => p.type === selectedFilter);

  const stats = {
    total: pets.length,
    dogs: pets.filter(p => p.type === 'dog').length,
    cats: pets.filter(p => p.type === 'cat').length,
    others: pets.filter(p => !['dog', 'cat'].includes(p.type)).length,
  };

  const renderPetCard = ({ item: pet }: { item: Pet }) => {
    const vacStatus = getVaccinationStatus(pet);
    const vacStatusColors = {
      'up-to-date': '#22c55e',
      'due-soon': '#f59e0b',
      'overdue': '#ef4444',
    };

    return (
      <Pressable 
        style={styles.petCard}
        onPress={() => router.push({ pathname: `/pet/${pet.id}`, params: { petId: pet.id } } as any)}
      >
        <View style={[styles.petAvatar, { backgroundColor: pet.color || PET_TYPE_COLORS[pet.type] }]}>
          <Ionicons name={PET_TYPE_ICONS[pet.type]} size={32} color="#fff" />
        </View>
        
        <View style={styles.petInfo}>
          <View style={styles.petHeader}>
            <ThemedText type="defaultSemiBold" style={styles.petName}>{pet.name}</ThemedText>
            <View style={[styles.genderBadge, pet.gender === 'male' ? styles.maleBadge : styles.femaleBadge]}>
              <Ionicons name={pet.gender === 'male' ? 'male' : 'female'} size={12} color="#fff" />
            </View>
          </View>
          
          <ThemedText style={styles.petBreed}>{pet.breed}</ThemedText>
          
          <View style={styles.petMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar" size={14} color="rgba(120,120,120,0.5)" />
              <ThemedText style={styles.metaText}>{getAgeText(pet.age)}</ThemedText>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="scale" size={14} color="rgba(120,120,120,0.5)" />
              <ThemedText style={styles.metaText}>{pet.weight} kg</ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.petStatus}>
          <View style={[styles.vacBadge, { backgroundColor: vacStatusColors[vacStatus.status] + '20' }]}>
            <View style={[styles.vacDot, { backgroundColor: vacStatusColors[vacStatus.status] }]} />
            <ThemedText style={[styles.vacText, { color: vacStatusColors[vacStatus.status] }]}>
              {vacStatus.status === 'up-to-date' ? '✓ Vax' : vacStatus.status === 'due-soon' ? '! Due' : '✗ Overdue'}
            </ThemedText>
          </View>
          <Ionicons name="chevron-forward" size={20} color="rgba(120,120,120,0.3)" />
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <ThemedText type="title" style={styles.title}>My Pets</ThemedText>
            <ThemedText style={styles.subtitle}>{stats.total} animals registered</ThemedText>
          </View>
          <Pressable style={styles.addBtn} onPress={() => router.push('/add-pet' as any)}>
            <Ionicons name="add" size={24} color="#0a7ea4" />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Stats Cards */}
          <View style={styles.statsRow}>
            <ThemedView style={[styles.statCard, { backgroundColor: 'rgba(245,158,11,0.08)' }]}>
              <Ionicons name="paw" size={24} color="#f59e0b" />
              <ThemedText type="defaultSemiBold" style={styles.statNumber}>{stats.dogs}</ThemedText>
              <ThemedText style={styles.statLabel}>Dogs</ThemedText>
            </ThemedView>
            <ThemedView style={[styles.statCard, { backgroundColor: 'rgba(139,92,246,0.08)' }]}>
              <Ionicons name="logo-octocat" size={24} color="#8b5cf6" />
              <ThemedText type="defaultSemiBold" style={styles.statNumber}>{stats.cats}</ThemedText>
              <ThemedText style={styles.statLabel}>Cats</ThemedText>
            </ThemedView>
            <ThemedView style={[styles.statCard, { backgroundColor: 'rgba(10,126,164,0.08)' }]}>
              <Ionicons name="egg" size={24} color="#0a7ea4" />
              <ThemedText type="defaultSemiBold" style={styles.statNumber}>{stats.others}</ThemedText>
              <ThemedText style={styles.statLabel}>Others</ThemedText>
            </ThemedView>
          </View>

          {/* Filter Tabs */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            <View style={styles.filters}>
              <Pressable 
                style={[styles.filterTab, selectedFilter === 'all' && styles.filterTabActive]}
                onPress={() => setSelectedFilter('all')}
              >
                <ThemedText style={[styles.filterText, selectedFilter === 'all' && styles.filterTextActive]}>All</ThemedText>
              </Pressable>
              {(Object.keys(PET_TYPE_LABELS) as PetType[]).map(type => (
                <Pressable 
                  key={type}
                  style={[styles.filterTab, selectedFilter === type && styles.filterTabActive]}
                  onPress={() => setSelectedFilter(type)}
                >
                  <Ionicons 
                    name={PET_TYPE_ICONS[type]} 
                    size={16} 
                    color={selectedFilter === type ? '#fff' : PET_TYPE_COLORS[type]} 
                    style={styles.filterIcon}
                  />
                  <ThemedText style={[styles.filterText, selectedFilter === type && styles.filterTextActive]}>
                    {PET_TYPE_LABELS[type]}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          {/* Pet List */}
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
            {selectedFilter === 'all' ? 'All Pets' : `${PET_TYPE_LABELS[selectedFilter]}s`}
          </ThemedText>

          <FlatList
            data={filteredPets}
            keyExtractor={item => item.id}
            renderItem={renderPetCard}
            scrollEnabled={false}
            contentContainerStyle={styles.petList}
            ListEmptyComponent={
              <View style={styles.emptyCard}>
                <Ionicons name="paw" size={48} color="rgba(120,120,120,0.3)" />
                <ThemedText style={styles.empty}>No {selectedFilter !== 'all' ? PET_TYPE_LABELS[selectedFilter] : 'pet'} found</ThemedText>
                <Pressable style={styles.addPetBtn} onPress={() => router.push('/add-pet' as any)}>
                  <ThemedText style={styles.addPetText}>Add Pet</ThemedText>
                </Pressable>
              </View>
            }
          />

          {/* Health Reminders */}
          <View style={styles.remindersHeader}>
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Health Reminders</ThemedText>
            <Pressable>
              <ThemedText style={styles.seeAll}>See All</ThemedText>
            </Pressable>
          </View>

          <ThemedView style={styles.reminderCard}>
            <View style={styles.reminderIcon}>
              <Ionicons name="medical" size={24} color="#ef4444" />
            </View>
            <View style={styles.reminderContent}>
              <ThemedText type="defaultSemiBold" style={styles.reminderTitle}>Rex - Rabies Vaccine Due</ThemedText>
              <ThemedText style={styles.reminderDate}>Due in 15 days (Mar 15, 2026)</ThemedText>
            </View>
            <Pressable style={styles.reminderAction}>
              <ThemedText style={styles.reminderActionText}>Book</ThemedText>
            </Pressable>
          </ThemedView>

          <ThemedView style={[styles.reminderCard, { borderLeftColor: '#f59e0b' }]}>
            <View style={[styles.reminderIcon, { backgroundColor: 'rgba(245,158,11,0.1)' }]}>
              <Ionicons name="calendar" size={24} color="#f59e0b" />
            </View>
            <View style={styles.reminderContent}>
              <ThemedText type="defaultSemiBold" style={styles.reminderTitle}>Luna - Annual Checkup</ThemedText>
              <ThemedText style={styles.reminderDate}>Overdue by 32 days</ThemedText>
            </View>
            <Pressable style={[styles.reminderAction, { backgroundColor: 'rgba(245,158,11,0.1)' }]}>
              <ThemedText style={[styles.reminderActionText, { color: '#f59e0b' }]}>Book</ThemedText>
            </Pressable>
          </ThemedView>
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
  addBtn: {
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
  scrollContent: {
    padding: 24,
    paddingTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.06)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 2,
  },
  filterScroll: {
    marginBottom: 20,
  },
  filters: {
    flexDirection: 'row',
    gap: 10,
    paddingRight: 24,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.12)',
    backgroundColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  filterTabActive: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  filterIcon: {
    marginRight: 4,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterTextActive: {
    color: '#fff',
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  petList: {
    gap: 12,
    marginBottom: 24,
  },
  petCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  petAvatar: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  petInfo: {
    flex: 1,
    gap: 4,
  },
  petHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  petName: {
    fontSize: 17,
  },
  genderBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  maleBadge: {
    backgroundColor: '#0a7ea4',
  },
  femaleBadge: {
    backgroundColor: '#ec4899',
  },
  petBreed: {
    fontSize: 14,
    opacity: 0.6,
  },
  petMeta: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    opacity: 0.6,
    fontWeight: '500',
  },
  petStatus: {
    alignItems: 'flex-end',
    gap: 8,
  },
  vacBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  vacDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  vacText: {
    fontSize: 11,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 40,
    gap: 12,
  },
  empty: {
    opacity: 0.5,
    fontSize: 15,
  },
  addPetBtn: {
    marginTop: 8,
    paddingHorizontal: 28,
    paddingVertical: 14,
    backgroundColor: '#0a7ea4',
    borderRadius: 24,
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  addPetText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  remindersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  seeAll: {
    color: '#0a7ea4',
    fontWeight: '600',
    fontSize: 14,
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
    marginBottom: 12,
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  reminderIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(239,68,68,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  reminderContent: {
    flex: 1,
    gap: 4,
  },
  reminderTitle: {
    fontSize: 15,
  },
  reminderDate: {
    fontSize: 13,
    opacity: 0.6,
  },
  reminderAction: {
    paddingHorizontal: 18,
    paddingVertical: 11,
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderRadius: 12,
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1,
  },
  reminderActionText: {
    color: '#ef4444',
    fontWeight: '700',
    fontSize: 13,
  },
});
