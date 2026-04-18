import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SuccessAnimation } from '@/components/animations';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';

export default function BookingSuccess() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <ThemedView style={styles.container}>
        <View style={styles.content}>
          <SuccessAnimation size={140} />
          
          <ThemedText type="title" style={styles.title}>
            Booking Confirmed!
          </ThemedText>
          
          <ThemedText style={styles.subtitle}>
            Your appointment has been successfully scheduled. You'll receive a confirmation email shortly.
          </ThemedText>

          <View style={styles.card}>
            <View style={styles.row}>
              <ThemedText style={styles.label}>Professional</ThemedText>
              <ThemedText type="defaultSemiBold">Dr. Sarah Martin</ThemedText>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <ThemedText style={styles.label}>Service</ThemedText>
              <ThemedText type="defaultSemiBold">General Checkup</ThemedText>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <ThemedText style={styles.label}>Date & Time</ThemedText>
              <ThemedText type="defaultSemiBold">Apr 18, 10:00 AM</ThemedText>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <ThemedText style={styles.label}>Total</ThemedText>
              <ThemedText type="defaultSemiBold" style={styles.price}>€45</ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <AppButton 
            title="View My Bookings" 
            onPress={() => router.push('/(tabs)/booking' as any)}
            size="lg"
          />
          <Pressable onPress={() => router.push('/(tabs)/home' as any)}>
            <ThemedText style={styles.backToHome}>Back to Home</ThemedText>
          </Pressable>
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
    padding: 24,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
  },
  title: {
    fontSize: 28,
    marginTop: 32,
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.6,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 24,
  },
  card: {
    width: '100%',
    marginTop: 40,
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.1)',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(120,120,120,0.1)',
  },
  label: {
    opacity: 0.6,
    fontSize: 15,
  },
  price: {
    color: '#22c55e',
    fontSize: 18,
  },
  footer: {
    gap: 16,
    paddingTop: 24,
  },
  backToHome: {
    textAlign: 'center',
    color: '#0a7ea4',
    fontWeight: '600',
    fontSize: 16,
    paddingVertical: 12,
  },
});
