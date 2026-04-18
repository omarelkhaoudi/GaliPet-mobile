import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';

type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

type BookingRequest = {
  id: string;
  professionalName: string;
  service: string;
  date: string;
  time: string;
  status: BookingStatus;
  price: string;
  duration: string;
  location: string;
};

type ProfessionalAvailability = {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  availableDates: string[];
  timeSlots: string[];
  services: { name: string; price: string; duration: string }[];
};

const STATUS_CONFIG: Record<BookingStatus, { label: string; color: string; bg: string; icon: string }> = {
  pending: { label: 'Pending', color: '#f59e0b', bg: '#f59e0b15', icon: 'time' },
  confirmed: { label: 'Confirmed', color: '#22c55e', bg: '#22c55e15', icon: 'checkmark-circle' },
  completed: { label: 'Completed', color: '#0a7ea4', bg: '#0a7ea415', icon: 'checkmark-done' },
  cancelled: { label: 'Cancelled', color: '#ef4444', bg: '#ef444415', icon: 'close-circle' },
};

const SERVICE_ICONS: Record<string, string> = {
  'Veterinary': 'medical', 'Vet': 'medical', 'Grooming': 'cut', 'Walking': 'walk',
  'Training': 'school', 'Sitting': 'home', 'Dog Walking': 'walk', 'Pet Groomer': 'cut',
  'Pet Trainer': 'school', 'Pet Sitter': 'home',
};

const MOCK_PROFESSIONALS: ProfessionalAvailability[] = [
  {
    id: '1',
    name: 'Dr. Sarah Martin',
    specialty: 'Veterinarian',
    rating: 4.9,
    availableDates: ['2026-04-20', '2026-04-21', '2026-04-22', '2026-04-24', '2026-04-25'],
    timeSlots: ['09:00', '10:00', '14:00', '15:00', '16:00'],
    services: [
      { name: 'General Checkup', price: '€45', duration: '30 min' },
      { name: 'Vaccination', price: '€35', duration: '15 min' },
      { name: 'Emergency Visit', price: '€80', duration: '45 min' },
    ],
  },
  {
    id: '2',
    name: 'Marie Dubois',
    specialty: 'Pet Groomer',
    rating: 4.8,
    availableDates: ['2026-04-20', '2026-04-21', '2026-04-23', '2026-04-26'],
    timeSlots: ['10:00', '11:00', '14:00', '15:30', '17:00'],
    services: [
      { name: 'Full Grooming', price: '€55', duration: '1h 30min' },
      { name: 'Bath & Dry', price: '€30', duration: '45 min' },
      { name: 'Nail Trimming', price: '€15', duration: '15 min' },
    ],
  },
  {
    id: '3',
    name: 'John Walker',
    specialty: 'Dog Walker',
    rating: 4.7,
    availableDates: ['2026-04-20', '2026-04-21', '2026-04-22', '2026-04-23', '2026-04-24', '2026-04-25', '2026-04-26'],
    timeSlots: ['08:00', '12:00', '17:00', '18:00'],
    services: [
      { name: '30min Walk', price: '€15', duration: '30 min' },
      { name: '1h Walk', price: '€25', duration: '1h' },
      { name: 'Group Walk', price: '€20', duration: '1h' },
    ],
  },
];

function getServiceIcon(service: string) {
  for (const [key, icon] of Object.entries(SERVICE_ICONS)) {
    if (service.includes(key)) return icon;
  }
  return 'paw';
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function generateCalendarDays() {
  const days = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    days.push(date.toISOString().split('T')[0]);
  }
  return days;
}

export default function Booking() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');
  const [items, setItems] = useState<BookingRequest[]>([
    { id: 'demo1', professionalName: 'Dr. Sarah Martin', service: 'General Checkup', date: '2026-04-18', time: '10:00', status: 'confirmed', price: '€45', duration: '30 min', location: 'Vet Clinic Paris' },
    { id: 'demo2', professionalName: 'John Walker', service: '1h Walk', date: '2026-04-19', time: '17:00', status: 'pending', price: '€25', duration: '1h', location: 'Bois de Boulogne' },
    { id: 'demo3', professionalName: 'Marie Dubois', service: 'Full Grooming', date: '2026-04-10', time: '14:00', status: 'completed', price: '€55', duration: '1h 30min', location: 'Salon Marie' },
  ]);
  
  // Booking flow state
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingStep, setBookingStep] = useState<'pro' | 'pet' | 'service' | 'date' | 'time' | 'confirm'>('pro');
  const [selectedPet, setSelectedPet] = useState<{ id: string; name: string; type: string } | null>(null);
  const [selectedPro, setSelectedPro] = useState<ProfessionalAvailability | null>(null);
  const [selectedService, setSelectedService] = useState<{ name: string; price: string; duration: string } | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');

  const calendarDays = useMemo(() => generateCalendarDays(), []);

  const filteredItems = useMemo(() => {
    if (activeTab === 'upcoming') {
      return items.filter(i => i.status === 'pending' || i.status === 'confirmed');
    }
    return items.filter(i => i.status === 'completed' || i.status === 'cancelled');
  }, [items, activeTab]);

  const startNewBooking = () => {
    setBookingStep('pro');
    setSelectedPro(null);
    setSelectedPet(null);
    setSelectedService(null);
    setSelectedDate('');
    setSelectedTime('');
    setShowBookingModal(true);
  };

  const selectPro = (pro: ProfessionalAvailability) => {
    setSelectedPro(pro);
    setBookingStep('pet');
  };

  const selectPet = (pet: { id: string; name: string; type: string }) => {
    setSelectedPet(pet);
    setBookingStep('service');
  };

  const selectService = (service: { name: string; price: string; duration: string }) => {
    setSelectedService(service);
    setBookingStep('date');
  };

  const selectDate = (date: string) => {
    if (selectedPro?.availableDates.includes(date)) {
      setSelectedDate(date);
      setBookingStep('time');
    }
  };

  const selectTime = (time: string) => {
    setSelectedTime(time);
    setBookingStep('confirm');
  };

  const confirmBooking = () => {
    if (!selectedPro || !selectedService || !selectedDate || !selectedTime) return;

    const newBooking: BookingRequest = {
      id: String(Date.now()),
      professionalName: selectedPro.name,
      service: selectedService.name,
      date: selectedDate,
      time: selectedTime,
      status: 'pending',
      price: selectedService.price,
      duration: selectedService.duration,
      location: selectedPro.specialty === 'Dog Walker' ? 'Meeting Point' : `${selectedPro.specialty} Center`,
    };

    setItems((prev) => [newBooking, ...prev]);
    setShowBookingModal(false);
    Alert.alert('Booking Confirmed!', `Your appointment with ${selectedPro.name} has been requested.`);
  };

  const cancelBooking = (id: string) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this appointment?',
      [
        { text: 'No', style: 'cancel' },
        { 
          text: 'Yes, Cancel', 
          style: 'destructive',
          onPress: () => {
            setItems(prev => prev.map(item => 
              item.id === id ? { ...item, status: 'cancelled' as BookingStatus } : item
            ));
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View>
                <ThemedText type="title" style={styles.title}>My Bookings</ThemedText>
                <ThemedText style={styles.subtitle}>{items.filter(i => i.status === 'pending' || i.status === 'confirmed').length} upcoming</ThemedText>
              </View>
              <Pressable style={styles.addBtn} onPress={startNewBooking}>
                <Ionicons name="add" size={24} color="#0a7ea4" />
              </Pressable>
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            <Pressable 
              onPress={() => setActiveTab('upcoming')}
              style={[styles.tab, activeTab === 'upcoming' && styles.tabActive]}
            >
              <ThemedText style={[styles.tabText, activeTab === 'upcoming' && styles.tabTextActive]}>
                Upcoming
              </ThemedText>
              <View style={[styles.tabBadge, activeTab === 'upcoming' && styles.tabBadgeActive]}>
                <ThemedText style={[styles.tabBadgeText, activeTab === 'upcoming' && styles.tabBadgeTextActive]}>
                  {items.filter(i => i.status === 'pending' || i.status === 'confirmed').length}
                </ThemedText>
              </View>
            </Pressable>
            <Pressable 
              onPress={() => setActiveTab('past')}
              style={[styles.tab, activeTab === 'past' && styles.tabActive]}
            >
              <ThemedText style={[styles.tabText, activeTab === 'past' && styles.tabTextActive]}>
                Past
              </ThemedText>
              <View style={[styles.tabBadge, activeTab === 'past' && styles.tabBadgeActive]}>
                <ThemedText style={[styles.tabBadgeText, activeTab === 'past' && styles.tabBadgeTextActive]}>
                  {items.filter(i => i.status === 'completed' || i.status === 'cancelled').length}
                </ThemedText>
              </View>
            </Pressable>
          </View>

          {/* Bookings List */}
          <View style={styles.listHeader}>
            <ThemedText type="defaultSemiBold" style={styles.listTitle}>
              {activeTab === 'upcoming' ? 'Upcoming' : 'History'}
            </ThemedText>
            <ThemedText style={styles.count}>{filteredItems.length}</ThemedText>
          </View>

          <FlatList
            data={filteredItems}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            renderItem={({ item }) => {
              const status = STATUS_CONFIG[item.status];
              const icon = getServiceIcon(item.service);
              return (
                <ThemedView style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={[styles.serviceIcon, { backgroundColor: status.bg }]}>
                      <Ionicons name={icon as any} size={22} color={status.color} />
                    </View>
                    <View style={styles.cardContent}>
                      <ThemedText type="defaultSemiBold" style={styles.cardTitle}>{item.professionalName}</ThemedText>
                      <ThemedText style={styles.cardService}>{item.service}</ThemedText>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                      <Ionicons name={status.icon as any} size={12} color={status.color} />
                      <ThemedText style={[styles.statusText, { color: status.color }]}>{status.label}</ThemedText>
                    </View>
                  </View>
                  <View style={styles.cardDetails}>
                    <View style={styles.detailRow}>
                      <Ionicons name="time" size={14} color="rgba(120,120,120,0.5)" />
                      <ThemedText style={styles.cardDetail}>{item.time} • {item.duration}</ThemedText>
                    </View>
                    <View style={styles.detailRow}>
                      <Ionicons name="location" size={14} color="rgba(120,120,120,0.5)" />
                      <ThemedText style={styles.cardDetail}>{item.location}</ThemedText>
                    </View>
                  </View>
                  <View style={styles.cardBottom}>
                    <View style={styles.dateRow}>
                      <Ionicons name="calendar" size={14} color="rgba(120,120,120,0.5)" />
                      <ThemedText style={styles.cardDate}>{formatDate(item.date)}</ThemedText>
                    </View>
                    <View style={styles.cardActions}>
                      {item.status === 'pending' && (
                        <Pressable 
                          style={styles.payBtn} 
                          onPress={() => router.push({
                            pathname: '/checkout',
                            params: {
                              bookingId: item.id,
                              professionalName: item.professionalName,
                              service: item.service,
                              price: item.price,
                              date: item.date,
                              time: item.time,
                            }
                          })}
                        >
                          <Ionicons name="card" size={14} color="#22c55e" />
                          <ThemedText style={styles.payText}>Pay</ThemedText>
                        </Pressable>
                      )}
                      {item.status !== 'cancelled' && item.status !== 'completed' && (
                        <Pressable style={styles.cancelBtn} onPress={() => cancelBooking(item.id)}>
                          <ThemedText style={styles.cancelText}>Cancel</ThemedText>
                        </Pressable>
                      )}
                      {item.status === 'confirmed' && (
                        <Pressable style={styles.messageBtn}>
                          <Ionicons name="chatbubble" size={16} color="#0a7ea4" />
                        </Pressable>
                      )}
                    </View>
                  </View>
                </ThemedView>
              );
            }}
            ListEmptyComponent={
              <View style={styles.emptyCard}>
                <Ionicons name="calendar-outline" size={48} color="rgba(120,120,120,0.3)" />
                <ThemedText style={styles.empty}>No {activeTab} bookings</ThemedText>
                <Pressable style={styles.bookNowBtn} onPress={startNewBooking}>
                  <ThemedText style={styles.bookNowText}>Book Now</ThemedText>
                </Pressable>
              </View>
            }
          />

          {/* New Booking CTA */}
          <Pressable style={styles.newBookingCard} onPress={startNewBooking}>
            <View style={styles.newBookingIcon}>
              <Ionicons name="calendar" size={28} color="#0a7ea4" />
            </View>
            <View style={styles.newBookingContent}>
              <ThemedText type="defaultSemiBold" style={styles.newBookingTitle}>Book a new appointment</ThemedText>
              <ThemedText style={styles.newBookingSubtitle}>Find a professional and schedule a service</ThemedText>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#0a7ea4" />
          </Pressable>
        </ScrollView>

        {/* Booking Modal */}
        <Modal
          visible={showBookingModal}
          animationType="slide"
          transparent={true}
          onRequestClose={() => setShowBookingModal(false)}
        >
          <View style={styles.modalOverlay}>
            <ThemedView style={styles.modalContent}>
              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <Pressable 
                  onPress={() => {
                    if (bookingStep === 'pro') setShowBookingModal(false);
                    else if (bookingStep === 'pet') setBookingStep('pro');
                    else if (bookingStep === 'service') setBookingStep('pet');
                    else if (bookingStep === 'date') setBookingStep('service');
                    else if (bookingStep === 'time') setBookingStep('date');
                    else if (bookingStep === 'confirm') setBookingStep('time');
                  }}
                  style={styles.modalBackBtn}
                >
                  <Ionicons name={bookingStep === 'pro' ? "close" : "arrow-back"} size={24} color="#0a7ea4" />
                </Pressable>
                <ThemedText type="defaultSemiBold" style={styles.modalTitle}>
                  {bookingStep === 'pro' && 'Select Professional'}
                  {bookingStep === 'pet' && 'Select Pet'}
                  {bookingStep === 'service' && 'Select Service'}
                  {bookingStep === 'date' && 'Select Date'}
                  {bookingStep === 'time' && 'Select Time'}
                  {bookingStep === 'confirm' && 'Confirm Booking'}
                </ThemedText>
                <View style={styles.modalPlaceholder} />
              </View>

              {/* Progress Steps */}
              <View style={styles.progressBar}>
                {['pro', 'pet', 'service', 'date', 'time', 'confirm'].map((step, idx) => (
                  <View key={step} style={[styles.progressStep, 
                    ['pro', 'pet', 'service', 'date', 'time', 'confirm'].indexOf(bookingStep) >= idx && styles.progressStepActive
                  ]} />
                ))}
              </View>

              <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                {/* Step 1: Select Professional */}
                {bookingStep === 'pro' && (
                  <View style={styles.stepContent}>
                    {MOCK_PROFESSIONALS.map((pro) => (
                      <Pressable key={pro.id} style={styles.proCard} onPress={() => selectPro(pro)}>
                        <View style={styles.proAvatar}>
                          <ThemedText style={styles.proAvatarText}>{pro.name.charAt(0)}</ThemedText>
                        </View>
                        <View style={styles.proInfo}>
                          <ThemedText type="defaultSemiBold" style={styles.proName}>{pro.name}</ThemedText>
                          <ThemedText style={styles.proSpecialty}>{pro.specialty}</ThemedText>
                          <View style={styles.proRating}>
                            <Ionicons name="star" size={14} color="#f59e0b" />
                            <ThemedText style={styles.proRatingText}>{pro.rating}</ThemedText>
                            <ThemedText style={styles.proSlots}>{pro.availableDates.length} dates available</ThemedText>
                          </View>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="rgba(120,120,120,0.3)" />
                      </Pressable>
                    ))}
                  </View>
                )}

                {/* Step 2: Select Pet */}
                {bookingStep === 'pet' && (
                  <View style={styles.stepContent}>
                    <View style={styles.selectedProBanner}>
                      <Ionicons name="person" size={16} color="#0a7ea4" />
                      <ThemedText style={styles.selectedProText}>{selectedPro?.name}</ThemedText>
                    </View>
                    <ThemedText style={styles.stepLabel}>Which pet needs this service?</ThemedText>
                    {[
                      { id: '1', name: 'Rex', type: 'dog', breed: 'Golden Retriever' },
                      { id: '2', name: 'Luna', type: 'cat', breed: 'Persian' },
                      { id: '3', name: 'Pip', type: 'bird', breed: 'Parakeet' },
                    ].map((pet) => (
                      <Pressable key={pet.id} style={styles.petCard} onPress={() => selectPet(pet)}>
                        <View style={[styles.petAvatar, { backgroundColor: pet.type === 'dog' ? '#f59e0b' : pet.type === 'cat' ? '#8b5cf6' : '#22c55e' }]}>
                          <Ionicons name={pet.type === 'dog' ? 'paw' : pet.type === 'cat' ? 'logo-octocat' : 'egg'} size={28} color="#fff" />
                        </View>
                        <View style={styles.petInfo}>
                          <ThemedText type="defaultSemiBold" style={styles.petName}>{pet.name}</ThemedText>
                          <ThemedText style={styles.petBreed}>{pet.breed}</ThemedText>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color="rgba(120,120,120,0.3)" />
                      </Pressable>
                    ))}
                  </View>
                )}

                {/* Step 3: Select Service */}
                {bookingStep === 'service' && selectedPro && (
                  <View style={styles.stepContent}>
                    <View style={styles.selectedProBanner}>
                      <Ionicons name="person" size={16} color="#0a7ea4" />
                      <ThemedText style={styles.selectedProText}>{selectedPro.name}</ThemedText>
                      <View style={styles.dotDivider} />
                      <Ionicons name="paw" size={14} color="#0a7ea4" />
                      <ThemedText style={styles.selectedServiceText}>{selectedPet?.name}</ThemedText>
                    </View>
                    {selectedPro.services.map((service, idx) => (
                      <Pressable key={idx} style={styles.serviceCard} onPress={() => selectService(service)}>
                        <View style={styles.serviceInfo}>
                          <ThemedText type="defaultSemiBold" style={styles.serviceName}>{service.name}</ThemedText>
                          <ThemedText style={styles.serviceDuration}>{service.duration}</ThemedText>
                        </View>
                        <ThemedText type="defaultSemiBold" style={styles.servicePrice}>{service.price}</ThemedText>
                      </Pressable>
                    ))}
                  </View>
                )}

                {/* Step 3: Select Date */}
                {bookingStep === 'date' && selectedPro && (
                  <View style={styles.stepContent}>
                    <View style={styles.selectedProBanner}>
                      <Ionicons name="person" size={16} color="#0a7ea4" />
                      <ThemedText style={styles.selectedProText}>{selectedPro.name}</ThemedText>
                      <View style={styles.dotDivider} />
                      <Ionicons name="paw" size={14} color="#0a7ea4" />
                      <ThemedText style={styles.selectedServiceText}>{selectedPet?.name}</ThemedText>
                      <View style={styles.dotDivider} />
                      <ThemedText style={styles.selectedServiceText}>{selectedService?.name}</ThemedText>
                    </View>
                    <ThemedText style={styles.stepLabel}>Available Dates</ThemedText>
                    <View style={styles.calendarGrid}>
                      {calendarDays.map((date) => {
                        const isAvailable = selectedPro.availableDates.includes(date);
                        const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'short' });
                        const dayNum = new Date(date).getDate();
                        const isSelected = selectedDate === date;
                        return (
                          <Pressable
                            key={date}
                            style={[styles.dateCell, 
                              !isAvailable && styles.dateCellDisabled,
                              isSelected && styles.dateCellSelected
                            ]}
                            onPress={() => isAvailable && selectDate(date)}
                            disabled={!isAvailable}
                          >
                            <ThemedText style={[styles.dateDay, isSelected && styles.dateTextSelected]}>{dayName}</ThemedText>
                            <ThemedText style={[styles.dateNum, isSelected && styles.dateTextSelected]}>{dayNum}</ThemedText>
                            {!isAvailable && <View style={styles.dateUnavailableDot} />}
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}

                {/* Step 4: Select Time */}
                {bookingStep === 'time' && selectedPro && (
                  <View style={styles.stepContent}>
                    <View style={styles.selectedProBanner}>
                      <Ionicons name="calendar" size={16} color="#0a7ea4" />
                      <ThemedText style={styles.selectedProText}>{formatDate(selectedDate)}</ThemedText>
                    </View>
                    <ThemedText style={styles.stepLabel}>Available Time Slots</ThemedText>
                    <View style={styles.timeGrid}>
                      {selectedPro.timeSlots.map((time) => {
                        const isSelected = selectedTime === time;
                        return (
                          <Pressable
                            key={time}
                            style={[styles.timeCell, isSelected && styles.timeCellSelected]}
                            onPress={() => selectTime(time)}
                          >
                            <ThemedText style={[styles.timeText, isSelected && styles.timeTextSelected]}>{time}</ThemedText>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                )}

                {/* Step 5: Confirm */}
                {bookingStep === 'confirm' && selectedPro && selectedService && (
                  <View style={styles.stepContent}>
                    <View style={styles.confirmCard}>
                      <View style={styles.confirmRow}>
                        <Ionicons name="person" size={18} color="#0a7ea4" />
                        <View style={styles.confirmInfo}>
                          <ThemedText style={styles.confirmLabel}>Professional</ThemedText>
                          <ThemedText type="defaultSemiBold" style={styles.confirmValue}>{selectedPro.name}</ThemedText>
                          <View style={styles.confirmRating}>
                            <Ionicons name="star" size={14} color="#f59e0b" />
                            <ThemedText style={styles.confirmRatingText}>{selectedPro.rating} (127 reviews)</ThemedText>
                          </View>
                        </View>
                      </View>
                      <View style={styles.confirmDivider} />
                      <View style={styles.confirmRow}>
                        <Ionicons name="paw" size={18} color="#0a7ea4" />
                        <View style={styles.confirmInfo}>
                          <ThemedText style={styles.confirmLabel}>Pet</ThemedText>
                          <ThemedText type="defaultSemiBold" style={styles.confirmValue}>{selectedPet?.name} ({selectedPet?.type})</ThemedText>
                        </View>
                      </View>
                      <View style={styles.confirmDivider} />
                      <View style={styles.confirmRow}>
                        <Ionicons name="cut" size={18} color="#0a7ea4" />
                        <View style={styles.confirmInfo}>
                          <ThemedText style={styles.confirmLabel}>Service</ThemedText>
                          <ThemedText type="defaultSemiBold" style={styles.confirmValue}>{selectedService.name}</ThemedText>
                        </View>
                      </View>
                      <View style={styles.confirmDivider} />
                      <View style={styles.confirmRow}>
                        <Ionicons name="calendar" size={18} color="#0a7ea4" />
                        <View style={styles.confirmInfo}>
                          <ThemedText style={styles.confirmLabel}>Date & Time</ThemedText>
                          <ThemedText type="defaultSemiBold" style={styles.confirmValue}>
                            {formatDate(selectedDate)} at {selectedTime}
                          </ThemedText>
                        </View>
                      </View>
                      <View style={styles.confirmDivider} />
                      <View style={styles.confirmRow}>
                        <Ionicons name="time" size={18} color="#0a7ea4" />
                        <View style={styles.confirmInfo}>
                          <ThemedText style={styles.confirmLabel}>Duration</ThemedText>
                          <ThemedText type="defaultSemiBold" style={styles.confirmValue}>{selectedService.duration}</ThemedText>
                        </View>
                      </View>
                      <View style={styles.confirmDivider} />
                      <View style={styles.confirmRow}>
                        <Ionicons name="cash" size={18} color="#22c55e" />
                        <View style={styles.confirmInfo}>
                          <ThemedText style={styles.confirmLabel}>Total Price</ThemedText>
                          <ThemedText type="defaultSemiBold" style={[styles.confirmValue, styles.confirmPrice]}>
                            {selectedService.price}
                          </ThemedText>
                        </View>
                      </View>
                    </View>
                  </View>
                )}
              </ScrollView>

              {/* Modal Footer */}
              {bookingStep === 'confirm' && (
                <View style={styles.modalFooter}>
                  <AppButton title="Confirm Booking" onPress={confirmBooking} size="lg" />
                </View>
              )}
            </ThemedView>
          </View>
        </Modal>
      </KeyboardAvoidingView>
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
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    gap: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 4,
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
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(10,126,164,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    gap: 12,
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
    backgroundColor: 'transparent',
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
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    minWidth: 24,
    alignItems: 'center',
  },
  tabBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  tabBadgeTextActive: {
    color: '#fff',
  },
  formCard: {
    borderRadius: 28,
    padding: 26,
    gap: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.06,
    shadowRadius: 28,
    elevation: 4,
  },
  formTitle: {
    fontSize: 18,
    marginBottom: 4,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listTitle: {
    fontSize: 18,
  },
  count: {
    fontSize: 14,
    opacity: 0.7,
    backgroundColor: 'rgba(120,120,120,0.1)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 14,
    overflow: 'hidden',
    fontWeight: '600',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  card: {
    borderRadius: 22,
    padding: 20,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 3,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  serviceIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  cardContent: {
    flex: 1,
    gap: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardService: {
    fontSize: 14,
    opacity: 0.6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(120,120,120,0.08)',
    paddingTop: 12,
    marginTop: 4,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardDate: {
    opacity: 0.6,
    fontSize: 13,
    fontWeight: '500',
  },
  messageBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(10,126,164,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  emptyCard: {
    alignItems: 'center',
    gap: 12,
    marginTop: 40,
    padding: 24,
  },
  empty: {
    textAlign: 'center',
    opacity: 0.5,
    fontSize: 15,
    fontWeight: '500',
  },
  bookNowBtn: {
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
  bookNowText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  cardDetails: {
    gap: 6,
    marginLeft: 60,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardDetail: {
    fontSize: 13,
    opacity: 0.6,
    fontWeight: '500',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cancelBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  cancelText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '700',
  },
  payBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(34,197,94,0.1)',
  },
  payText: {
    color: '#22c55e',
    fontSize: 12,
    fontWeight: '700',
  },
  newBookingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(10,126,164,0.2)',
    backgroundColor: 'rgba(10,126,164,0.04)',
    marginTop: 8,
  },
  newBookingIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: 'rgba(10,126,164,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  newBookingContent: {
    flex: 1,
    gap: 4,
  },
  newBookingTitle: {
    fontSize: 16,
  },
  newBookingSubtitle: {
    fontSize: 13,
    opacity: 0.6,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    minHeight: '85%',
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(120,120,120,0.1)',
  },
  modalBackBtn: {
    padding: 8,
    marginLeft: -8,
  },
  modalTitle: {
    fontSize: 17,
  },
  modalPlaceholder: {
    width: 40,
  },
  progressBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  progressStep: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(120,120,120,0.15)',
  },
  progressStepActive: {
    backgroundColor: '#0a7ea4',
  },
  modalScroll: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  stepContent: {
    gap: 12,
  },
  // Pro Selection
  proCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  proAvatar: {
    width: 60,
    height: 60,
    borderRadius: 22,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  proAvatarText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  proInfo: {
    flex: 1,
    gap: 4,
  },
  proName: {
    fontSize: 16,
  },
  proSpecialty: {
    fontSize: 14,
    opacity: 0.6,
  },
  proRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  proRatingText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#f59e0b',
  },
  proSlots: {
    fontSize: 12,
    opacity: 0.5,
    marginLeft: 4,
  },
  // Service Selection
  selectedProBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: 'rgba(10,126,164,0.08)',
    borderRadius: 12,
    marginBottom: 8,
  },
  selectedProText: {
    fontSize: 14,
    fontWeight: '600',
  },
  selectedServiceText: {
    fontSize: 14,
    opacity: 0.7,
  },
  dotDivider: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(120,120,120,0.3)',
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  serviceInfo: {
    gap: 4,
  },
  serviceName: {
    fontSize: 16,
  },
  serviceDuration: {
    fontSize: 13,
    opacity: 0.6,
  },
  servicePrice: {
    fontSize: 18,
    color: '#0a7ea4',
  },
  // Date Selection
  stepLabel: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.7,
    marginTop: 8,
    marginBottom: 4,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  dateCell: {
    width: '13%',
    aspectRatio: 0.8,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.12)',
    padding: 4,
    minWidth: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  dateCellSelected: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  dateCellDisabled: {
    backgroundColor: 'rgba(120,120,120,0.05)',
    borderColor: 'rgba(120,120,120,0.08)',
  },
  dateDay: {
    fontSize: 11,
    opacity: 0.6,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  dateNum: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  dateTextSelected: {
    color: '#fff',
  },
  dateUnavailableDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(239,68,68,0.5)',
    marginTop: 4,
  },
  // Time Selection
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  timeCell: {
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.12)',
    minWidth: 88,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  timeCellSelected: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  timeText: {
    fontSize: 15,
    fontWeight: '600',
  },
  timeTextSelected: {
    color: '#fff',
  },
  // Pet Selection
  petCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.08)',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  petAvatar: {
    width: 60,
    height: 60,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  petInfo: {
    flex: 1,
    gap: 4,
  },
  petName: {
    fontSize: 16,
  },
  petBreed: {
    fontSize: 14,
    opacity: 0.6,
  },
  // Confirm
  confirmCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.12)',
    gap: 16,
    marginTop: 8,
  },
  confirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  confirmInfo: {
    flex: 1,
    gap: 2,
  },
  confirmLabel: {
    fontSize: 12,
    opacity: 0.6,
  },
  confirmValue: {
    fontSize: 15,
  },
  confirmDivider: {
    height: 1,
    backgroundColor: 'rgba(120,120,120,0.1)',
    marginLeft: 34,
  },
  confirmPrice: {
    color: '#22c55e',
    fontSize: 18,
  },
  confirmRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  confirmRatingText: {
    fontSize: 13,
    color: '#f59e0b',
    fontWeight: '600',
  },
  modalFooter: {
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(120,120,120,0.1)',
  },
});
