import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

type PetType = 'dog' | 'cat' | 'bird' | 'rabbit' | 'fish' | 'other';

interface Vaccination {
  name: string;
  date: string;
  nextDue?: string;
}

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
  vaccinations: Vaccination[];
  lastCheckup?: string;
}

const MOCK_PETS: Record<string, Pet> = {
  '1': {
    id: '1',
    name: 'Rex',
    type: 'dog',
    breed: 'Golden Retriever',
    age: 3,
    weight: 28,
    gender: 'male',
    color: '#f59e0b',
    allergies: ['Chicken', 'Beef'],
    medicalNotes: 'Healthy and active. Needs regular exercise. Loves to play fetch.',
    vaccinations: [
      { name: 'Rabies', date: '2025-03-15', nextDue: '2026-03-15' },
      { name: 'DHPP', date: '2025-03-15', nextDue: '2026-03-15' },
      { name: 'Bordetella', date: '2025-09-10', nextDue: '2026-09-10' },
    ],
    lastCheckup: '2026-01-10',
  },
  '2': {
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
      { name: 'FeLV', date: '2025-02-20', nextDue: '2026-02-20' },
    ],
    lastCheckup: '2025-12-15',
  },
  '3': {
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
};

const PET_TYPE_ICONS: Record<PetType, any> = {
  dog: 'paw',
  cat: 'logo-octocat',
  bird: 'egg',
  rabbit: 'logo-rabbit',
  fish: 'water',
  other: 'ellipse',
};

function getAgeText(age: number): string {
  if (age < 1) {
    const months = Math.round(age * 12);
    return `${months} months`;
  }
  return `${age} years old`;
}

function getDaysUntil(dateStr: string): number {
  const today = new Date();
  const target = new Date(dateStr);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function PetDetail() {
  const router = useRouter();
  const { petId } = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState<'overview' | 'health' | 'history'>('overview');

  const pet = MOCK_PETS[petId as string] || MOCK_PETS['1'];

  const handleDelete = () => {
    Alert.alert(
      'Remove Pet',
      `Are you sure you want to remove ${pet.name} from your pets?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => router.back() },
      ]
    );
  };

  const renderOverviewTab = () => (
    <View style={styles.tabContent}>
      {/* Quick Stats */}
      <View style={styles.statsGrid}>
        <ThemedView style={styles.statBox}>
          <Ionicons name="calendar" size={24} color="#0a7ea4" />
          <ThemedText type="defaultSemiBold" style={styles.statValue}>{getAgeText(pet.age)}</ThemedText>
          <ThemedText style={styles.statLabel}>Age</ThemedText>
        </ThemedView>
        <ThemedView style={styles.statBox}>
          <Ionicons name="scale" size={24} color="#22c55e" />
          <ThemedText type="defaultSemiBold" style={styles.statValue}>{pet.weight} kg</ThemedText>
          <ThemedText style={styles.statLabel}>Weight</ThemedText>
        </ThemedView>
        <ThemedView style={styles.statBox}>
          <Ionicons name={pet.gender === 'male' ? 'male' : 'female'} size={24} color="#ec4899" />
          <ThemedText type="defaultSemiBold" style={styles.statValue}>{pet.gender === 'male' ? 'Male' : 'Female'}</ThemedText>
          <ThemedText style={styles.statLabel}>Gender</ThemedText>
        </ThemedView>
      </View>

      {/* Allergies */}
      {pet.allergies && pet.allergies.length > 0 && (
        <ThemedView style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="warning" size={20} color="#ef4444" />
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Allergies</ThemedText>
          </View>
          <View style={styles.allergyList}>
            {pet.allergies.map((allergy, i) => (
              <View key={i} style={styles.allergyChip}>
                <ThemedText style={styles.allergyText}>{allergy}</ThemedText>
              </View>
            ))}
          </View>
        </ThemedView>
      )}

      {/* Medical Notes */}
      {pet.medicalNotes && (
        <ThemedView style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="document-text" size={20} color="#0a7ea4" />
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Medical Notes</ThemedText>
          </View>
          <ThemedText style={styles.notesText}>{pet.medicalNotes}</ThemedText>
        </ThemedView>
      )}

      {/* Last Checkup */}
      {pet.lastCheckup && (
        <ThemedView style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Ionicons name="time" size={20} color="#f59e0b" />
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Last Checkup</ThemedText>
          </View>
          <ThemedText style={styles.checkupDate}>{pet.lastCheckup}</ThemedText>
          <Pressable style={styles.bookBtn}>
            <Ionicons name="calendar" size={16} color="#fff" />
            <ThemedText style={styles.bookBtnText}>Book Next Checkup</ThemedText>
          </Pressable>
        </ThemedView>
      )}
    </View>
  );

  const renderHealthTab = () => (
    <View style={styles.tabContent}>
      {/* Vaccination Status */}
      <ThemedView style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="medical" size={20} color="#22c55e" />
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Vaccinations</ThemedText>
        </View>
        
        {pet.vaccinations.length === 0 ? (
          <View style={styles.emptyVaccines}>
            <Ionicons name="shield-checkmark" size={40} color="rgba(120,120,120,0.3)" />
            <ThemedText style={styles.emptyText}>No vaccinations recorded</ThemedText>
          </View>
        ) : (
          <View style={styles.vaccineList}>
            {pet.vaccinations.map((vax, i) => {
              const daysUntil = vax.nextDue ? getDaysUntil(vax.nextDue) : null;
              const isOverdue = daysUntil !== null && daysUntil < 0;
              const isDueSoon = daysUntil !== null && daysUntil >= 0 && daysUntil <= 30;

              return (
                <View key={i} style={styles.vaccineItem}>
                  <View style={styles.vaccineInfo}>
                    <ThemedText type="defaultSemiBold" style={styles.vaccineName}>{vax.name}</ThemedText>
                    <ThemedText style={styles.vaccineDate}>Given: {vax.date}</ThemedText>
                    {vax.nextDue && (
                      <ThemedText style={[
                        styles.vaccineDue,
                        isOverdue && styles.overdueText,
                        isDueSoon && styles.dueSoonText,
                      ]}>
                        Next: {vax.nextDue}
                        {isOverdue && ' (Overdue)'}
                        {isDueSoon && ` (${daysUntil} days)`}
                      </ThemedText>
                    )}
                  </View>
                  <View style={[
                    styles.vaccineStatus,
                    isOverdue ? styles.statusOverdue : isDueSoon ? styles.statusDueSoon : styles.statusOk,
                  ]}>
                    <Ionicons 
                      name={isOverdue ? 'alert-circle' : isDueSoon ? 'time' : 'checkmark-circle'} 
                      size={20} 
                      color={isOverdue ? '#ef4444' : isDueSoon ? '#f59e0b' : '#22c55e'} 
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <Pressable style={styles.addVaccineBtn}>
          <Ionicons name="add" size={20} color="#0a7ea4" />
          <ThemedText style={styles.addVaccineText}>Add Vaccination</ThemedText>
        </Pressable>
      </ThemedView>

      {/* Health Metrics */}
      <ThemedView style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="trending-up" size={20} color="#0a7ea4" />
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Weight History</ThemedText>
        </View>
        <View style={styles.weightChart}>
          {[
            { date: 'Jan 2025', weight: pet.weight + 2 },
            { date: 'Mar 2025', weight: pet.weight + 1 },
            { date: 'Jun 2025', weight: pet.weight + 0.5 },
            { date: 'Now', weight: pet.weight },
          ].map((point, i, arr) => (
            <View key={i} style={styles.weightPoint}>
              <View style={styles.weightBarContainer}>
                <View style={[styles.weightBar, { height: `${(point.weight / (Math.max(...arr.map(a => a.weight)) + 5)) * 100}%` }]} />
              </View>
              <ThemedText style={styles.weightDate}>{point.date}</ThemedText>
              <ThemedText style={styles.weightValue}>{point.weight}kg</ThemedText>
            </View>
          ))}
        </View>
      </ThemedView>
    </View>
  );

  const renderHistoryTab = () => (
    <View style={styles.tabContent}>
      <ThemedView style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Ionicons name="calendar" size={20} color="#8b5cf6" />
          <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Appointments History</ThemedText>
        </View>

        {[
          { date: '2026-01-10', service: 'Annual Checkup', pro: 'Dr. Sarah Martin', type: 'checkup' },
          { date: '2025-09-15', service: 'Grooming', pro: 'Emma Groomer', type: 'grooming' },
          { date: '2025-03-15', service: 'Vaccination', pro: 'Dr. Sarah Martin', type: 'vaccine' },
          { date: '2024-12-20', service: 'General Checkup', pro: 'Dr. Sarah Martin', type: 'checkup' },
        ].map((apt, i) => (
          <View key={i} style={styles.historyItem}>
            <View style={[styles.historyIcon, 
              apt.type === 'checkup' ? { backgroundColor: 'rgba(10,126,164,0.1)' } :
              apt.type === 'grooming' ? { backgroundColor: 'rgba(236,72,153,0.1)' } :
              { backgroundColor: 'rgba(34,197,94,0.1)' }
            ]}>
              <Ionicons 
                name={apt.type === 'checkup' ? 'medical' : apt.type === 'grooming' ? 'cut' : 'shield-checkmark'} 
                size={18} 
                color={apt.type === 'checkup' ? '#0a7ea4' : apt.type === 'grooming' ? '#ec4899' : '#22c55e'} 
              />
            </View>
            <View style={styles.historyInfo}>
              <ThemedText type="defaultSemiBold" style={styles.historyService}>{apt.service}</ThemedText>
              <ThemedText style={styles.historyPro}>{apt.pro}</ThemedText>
            </View>
            <ThemedText style={styles.historyDate}>{apt.date}</ThemedText>
          </View>
        ))}
      </ThemedView>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={26} color="#fff" />
          </Pressable>
          <Pressable onPress={handleDelete} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={22} color="#fff" />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Hero Section */}
          <View style={[styles.hero, { backgroundColor: pet.color }]}>
            <View style={styles.heroAvatar}>
              <Ionicons name={PET_TYPE_ICONS[pet.type]} size={64} color="#fff" />
            </View>
            <ThemedText style={styles.heroName}>{pet.name}</ThemedText>
            <ThemedText style={styles.heroBreed}>{pet.breed}</ThemedText>
          </View>

          {/* Tab Navigation */}
          <View style={styles.tabBar}>
            <Pressable 
              style={[styles.tab, activeTab === 'overview' && styles.tabActive]}
              onPress={() => setActiveTab('overview')}
            >
              <Ionicons 
                name="information-circle" 
                size={18} 
                color={activeTab === 'overview' ? '#0a7ea4' : 'rgba(120,120,120,0.5)'} 
              />
              <ThemedText style={[styles.tabText, activeTab === 'overview' && styles.tabTextActive]}>
                Overview
              </ThemedText>
            </Pressable>
            <Pressable 
              style={[styles.tab, activeTab === 'health' && styles.tabActive]}
              onPress={() => setActiveTab('health')}
            >
              <Ionicons 
                name="medical" 
                size={18} 
                color={activeTab === 'health' ? '#0a7ea4' : 'rgba(120,120,120,0.5)'} 
              />
              <ThemedText style={[styles.tabText, activeTab === 'health' && styles.tabTextActive]}>
                Health
              </ThemedText>
            </Pressable>
            <Pressable 
              style={[styles.tab, activeTab === 'history' && styles.tabActive]}
              onPress={() => setActiveTab('history')}
            >
              <Ionicons 
                name="time" 
                size={18} 
                color={activeTab === 'history' ? '#0a7ea4' : 'rgba(120,120,120,0.5)'} 
              />
              <ThemedText style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
                History
              </ThemedText>
            </Pressable>
          </View>

          {/* Tab Content */}
          {activeTab === 'overview' && renderOverviewTab()}
          {activeTab === 'health' && renderHealthTab()}
          {activeTab === 'history' && renderHistoryTab()}

          <View style={styles.bottomPadding} />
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  backBtn: {
    padding: 8,
  },
  deleteBtn: {
    padding: 8,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 40,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroAvatar: {
    width: 120,
    height: 120,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
  },
  heroBreed: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 12,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(120,120,120,0.05)',
  },
  tabActive: {
    backgroundColor: 'rgba(10,126,164,0.1)',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(120,120,120,0.6)',
  },
  tabTextActive: {
    color: '#0a7ea4',
  },
  tabContent: {
    padding: 24,
    paddingTop: 8,
    gap: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.1)',
    gap: 8,
  },
  statValue: {
    fontSize: 15,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.5,
  },
  sectionCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.1)',
    gap: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
  },
  allergyList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  allergyChip: {
    backgroundColor: 'rgba(239,68,68,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  allergyText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '600',
  },
  notesText: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 22,
  },
  checkupDate: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f59e0b',
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0a7ea4',
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 8,
  },
  bookBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  emptyVaccines: {
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  emptyText: {
    opacity: 0.5,
    fontSize: 14,
  },
  vaccineList: {
    gap: 12,
  },
  vaccineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(120,120,120,0.08)',
  },
  vaccineInfo: {
    flex: 1,
    gap: 4,
  },
  vaccineName: {
    fontSize: 15,
  },
  vaccineDate: {
    fontSize: 12,
    opacity: 0.5,
  },
  vaccineDue: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 2,
  },
  overdueText: {
    color: '#ef4444',
    fontWeight: '600',
  },
  dueSoonText: {
    color: '#f59e0b',
    fontWeight: '600',
  },
  vaccineStatus: {
    padding: 8,
    borderRadius: 10,
  },
  statusOk: {
    backgroundColor: 'rgba(34,197,94,0.1)',
  },
  statusDueSoon: {
    backgroundColor: 'rgba(245,158,11,0.1)',
  },
  statusOverdue: {
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  addVaccineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(10,126,164,0.3)',
    marginTop: 8,
  },
  addVaccineText: {
    color: '#0a7ea4',
    fontWeight: '600',
    fontSize: 14,
  },
  weightChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingTop: 20,
  },
  weightPoint: {
    alignItems: 'center',
    flex: 1,
  },
  weightBarContainer: {
    width: 40,
    height: 80,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(120,120,120,0.05)',
    borderRadius: 8,
    overflow: 'hidden',
  },
  weightBar: {
    backgroundColor: '#0a7ea4',
    borderRadius: 8,
    width: '100%',
  },
  weightDate: {
    fontSize: 11,
    opacity: 0.5,
    marginTop: 8,
  },
  weightValue: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(120,120,120,0.08)',
  },
  historyIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyInfo: {
    flex: 1,
    gap: 2,
  },
  historyService: {
    fontSize: 15,
  },
  historyPro: {
    fontSize: 13,
    opacity: 0.5,
  },
  historyDate: {
    fontSize: 12,
    opacity: 0.5,
  },
  bottomPadding: {
    height: 40,
  },
});
