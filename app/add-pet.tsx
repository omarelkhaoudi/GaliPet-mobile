import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';

type PetType = 'dog' | 'cat' | 'bird' | 'rabbit' | 'fish' | 'other';

const PET_TYPES: { type: PetType; icon: any; label: string; color: string }[] = [
  { type: 'dog', icon: 'paw', label: 'Dog', color: '#f59e0b' },
  { type: 'cat', icon: 'logo-octocat', label: 'Cat', color: '#8b5cf6' },
  { type: 'bird', icon: 'egg', label: 'Bird', color: '#22c55e' },
  { type: 'rabbit', icon: 'logo-rabbit', label: 'Rabbit', color: '#ec4899' },
  { type: 'fish', icon: 'water', label: 'Fish', color: '#0a7ea4' },
  { type: 'other', icon: 'ellipse', label: 'Other', color: '#6b7280' },
];

const BREEDS: Record<PetType, string[]> = {
  dog: ['Golden Retriever', 'Labrador', 'French Bulldog', 'German Shepherd', 'Poodle', 'Beagle', 'Mixed'],
  cat: ['Persian', 'Siamese', 'Maine Coon', 'British Shorthair', 'Ragdoll', 'Mixed'],
  bird: ['Parakeet', 'Canary', 'Cockatiel', 'Parrot', 'Lovebird', 'Other'],
  rabbit: ['Holland Lop', 'Mini Rex', 'Lionhead', 'Dutch', 'English Angora', 'Other'],
  fish: ['Goldfish', 'Betta', 'Guppy', 'Tetra', 'Cichlid', 'Other'],
  other: ['Hamster', 'Guinea Pig', 'Turtle', 'Reptile', 'Other'],
};

export default function AddPet() {
  const router = useRouter();
  
  const [selectedType, setSelectedType] = useState<PetType | null>(null);
  const [name, setName] = useState('');
  const [breed, setBreed] = useState('');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [allergies, setAllergies] = useState('');
  const [medicalNotes, setMedicalNotes] = useState('');
  const [currentStep, setCurrentStep] = useState(1);

  const isStep1Valid = selectedType && name.length >= 2;
  const isStep2Valid = breed && age && weight;
  const totalSteps = 3;

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  const handleSubmit = () => {
    Alert.alert(
      'Pet Added!',
      `${name} has been successfully added to your pets.`,
      [{ text: 'Great!', onPress: () => router.replace('/pets' as any) }]
    );
  };

  const renderStepIndicator = () => (
    <View style={styles.progressBar}>
      {[1, 2, 3].map((step) => (
        <View 
          key={step} 
          style={[styles.progressStep, step <= currentStep && styles.progressStepActive]} 
        />
      ))}
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <ThemedText type="defaultSemiBold" style={styles.stepTitle}>What type of pet?</ThemedText>
      <ThemedText style={styles.stepSubtitle}>Select your pet's species</ThemedText>
      
      <View style={styles.typeGrid}>
        {PET_TYPES.map((pet) => (
          <Pressable
            key={pet.type}
            style={[
              styles.typeCard,
              selectedType === pet.type && { borderColor: pet.color, backgroundColor: pet.color + '10' }
            ]}
            onPress={() => setSelectedType(pet.type)}
          >
            <View style={[styles.typeIcon, { backgroundColor: pet.color + '15' }]}>
              <Ionicons name={pet.icon} size={28} color={pet.color} />
            </View>
            <ThemedText style={[styles.typeLabel, selectedType === pet.type && { color: pet.color, fontWeight: '700' }]}>
              {pet.label}
            </ThemedText>
            {selectedType === pet.type && (
              <View style={[styles.checkBadge, { backgroundColor: pet.color }]}>
                <Ionicons name="checkmark" size={12} color="#fff" />
              </View>
            )}
          </Pressable>
        ))}
      </View>

      <View style={styles.inputGroup}>
        <ThemedText style={styles.inputLabel}>Pet's Name</ThemedText>
        <TextInput
          style={styles.input}
          placeholder="e.g., Rex, Luna..."
          placeholderTextColor="rgba(120,120,120,0.4)"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <ThemedText type="defaultSemiBold" style={styles.stepTitle}>Pet Details</ThemedText>
      <ThemedText style={styles.stepSubtitle}>Tell us more about {name}</ThemedText>

      {/* Gender Selection */}
      <View style={styles.inputGroup}>
        <ThemedText style={styles.inputLabel}>Gender</ThemedText>
        <View style={styles.genderRow}>
          <Pressable 
            style={[styles.genderBtn, gender === 'male' && styles.genderBtnActive]}
            onPress={() => setGender('male')}
          >
            <Ionicons name="male" size={20} color={gender === 'male' ? '#fff' : '#0a7ea4'} />
            <ThemedText style={[styles.genderText, gender === 'male' && styles.genderTextActive]}>Male</ThemedText>
          </Pressable>
          <Pressable 
            style={[styles.genderBtn, gender === 'female' && styles.genderBtnActive]}
            onPress={() => setGender('female')}
          >
            <Ionicons name="female" size={20} color={gender === 'female' ? '#fff' : '#ec4899'} />
            <ThemedText style={[styles.genderText, gender === 'female' && styles.genderTextActive]}>Female</ThemedText>
          </Pressable>
        </View>
      </View>

      {/* Breed Selection */}
      <View style={styles.inputGroup}>
        <ThemedText style={styles.inputLabel}>Breed</ThemedText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.breedScroll}>
          <View style={styles.breedRow}>
            {selectedType && BREEDS[selectedType].map((b) => (
              <Pressable
                key={b}
                style={[styles.breedChip, breed === b && styles.breedChipActive]}
                onPress={() => setBreed(b)}
              >
                <ThemedText style={[styles.breedText, breed === b && styles.breedTextActive]}>{b}</ThemedText>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Age and Weight */}
      <View style={styles.rowInputs}>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <ThemedText style={styles.inputLabel}>Age (years)</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="e.g., 3"
            placeholderTextColor="rgba(120,120,120,0.4)"
            keyboardType="decimal-pad"
            value={age}
            onChangeText={setAge}
          />
        </View>
        <View style={[styles.inputGroup, { flex: 1 }]}>
          <ThemedText style={styles.inputLabel}>Weight (kg)</ThemedText>
          <TextInput
            style={styles.input}
            placeholder="e.g., 12.5"
            placeholderTextColor="rgba(120,120,120,0.4)"
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={setWeight}
          />
        </View>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <ThemedText type="defaultSemiBold" style={styles.stepTitle}>Health Information</ThemedText>
      <ThemedText style={styles.stepSubtitle}>Optional but recommended</ThemedText>

      <View style={styles.inputGroup}>
        <ThemedText style={styles.inputLabel}>Allergies (optional)</ThemedText>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="e.g., Chicken, Beef, Pollen..."
          placeholderTextColor="rgba(120,120,120,0.4)"
          value={allergies}
          onChangeText={setAllergies}
          multiline
          numberOfLines={3}
        />
      </View>

      <View style={styles.inputGroup}>
        <ThemedText style={styles.inputLabel}>Medical Notes (optional)</ThemedText>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Any important health information..."
          placeholderTextColor="rgba(120,120,120,0.4)"
          value={medicalNotes}
          onChangeText={setMedicalNotes}
          multiline
          numberOfLines={4}
        />
      </View>

      {/* Summary Card */}
      <ThemedView style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <Ionicons name="paw" size={24} color="#0a7ea4" />
          <ThemedText type="defaultSemiBold" style={styles.summaryTitle}>Summary</ThemedText>
        </View>
        <View style={styles.summaryRow}>
          <ThemedText style={styles.summaryLabel}>Name</ThemedText>
          <ThemedText style={styles.summaryValue}>{name}</ThemedText>
        </View>
        <View style={styles.summaryRow}>
          <ThemedText style={styles.summaryLabel}>Type</ThemedText>
          <ThemedText style={styles.summaryValue}>{selectedType?.charAt(0).toUpperCase()}{selectedType?.slice(1)}</ThemedText>
        </View>
        <View style={styles.summaryRow}>
          <ThemedText style={styles.summaryLabel}>Breed</ThemedText>
          <ThemedText style={styles.summaryValue}>{breed}</ThemedText>
        </View>
        <View style={styles.summaryRow}>
          <ThemedText style={styles.summaryLabel}>Age</ThemedText>
          <ThemedText style={styles.summaryValue}>{age} years</ThemedText>
        </View>
        <View style={styles.summaryRow}>
          <ThemedText style={styles.summaryLabel}>Weight</ThemedText>
          <ThemedText style={styles.summaryValue}>{weight} kg</ThemedText>
        </View>
      </ThemedView>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ThemedView style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={handleBack} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={26} color="#0a7ea4" />
            </Pressable>
            <ThemedText type="defaultSemiBold" style={styles.headerTitle}>Add Pet</ThemedText>
            <View style={styles.headerPlaceholder} />
          </View>

          {renderStepIndicator()}

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <View style={styles.stepIndicator}>
              <ThemedText style={styles.stepCount}>Step {currentStep} of {totalSteps}</ThemedText>
            </View>
            <AppButton
              title={currentStep === totalSteps ? 'Add Pet' : 'Continue'}
              onPress={handleNext}
              disabled={
                (currentStep === 1 && !isStep1Valid) || 
                (currentStep === 2 && !isStep2Valid)
              }
              size="lg"
            />
          </View>
        </ThemedView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(120,120,120,0.1)',
  },
  backBtn: {
    padding: 4,
    width: 40,
  },
  headerTitle: {
    fontSize: 17,
  },
  headerPlaceholder: {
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
  scroll: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  stepContent: {
    gap: 24,
    paddingBottom: 24,
  },
  stepTitle: {
    fontSize: 24,
    marginBottom: 4,
  },
  stepSubtitle: {
    fontSize: 15,
    opacity: 0.55,
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  typeCard: {
    width: '30%',
    aspectRatio: 1,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    position: 'relative',
  },
  typeIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  checkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    opacity: 0.8,
  },
  input: {
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.15)',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 14,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 12,
  },
  genderBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.15)',
  },
  genderBtnActive: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  genderText: {
    fontSize: 15,
    fontWeight: '600',
  },
  genderTextActive: {
    color: '#fff',
  },
  breedScroll: {
    marginTop: 4,
  },
  breedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingRight: 24,
  },
  breedChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.15)',
    backgroundColor: 'transparent',
  },
  breedChipActive: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  breedText: {
    fontSize: 14,
    fontWeight: '500',
  },
  breedTextActive: {
    color: '#fff',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 16,
  },
  summaryCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.12)',
    gap: 12,
    marginTop: 8,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  summaryTitle: {
    fontSize: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    opacity: 0.6,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(120,120,120,0.1)',
  },
  stepIndicator: {
    alignItems: 'center',
    marginBottom: 12,
  },
  stepCount: {
    fontSize: 13,
    opacity: 0.5,
  },
});
