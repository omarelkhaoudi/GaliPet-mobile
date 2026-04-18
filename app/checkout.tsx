import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';

const MOCK_CARDS = [
  { id: '1', type: 'visa', last4: '4242', expiry: '12/27' },
  { id: '2', type: 'mastercard', last4: '8888', expiry: '09/26' },
];

function formatCardNumber(text: string) {
  const cleaned = text.replace(/\s/g, '').replace(/[^0-9]/g, '');
  const chunks = cleaned.match(/.{1,4}/g);
  return chunks ? chunks.join(' ') : cleaned;
}

function detectCardType(number: string): string {
  const clean = number.replace(/\s/g, '');
  if (clean.startsWith('4')) return 'visa';
  if (/^5[1-5]/.test(clean)) return 'mastercard';
  if (/^3[47]/.test(clean)) return 'amex';
  return 'card';
}

function getCardIcon(type: string) {
  const icons: Record<string, any> = {
    visa: 'card-outline',
    mastercard: 'card-outline',
    amex: 'card-outline',
    card: 'card-outline',
  };
  return icons[type] || 'card-outline';
}

export default function Checkout() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const bookingId = params.bookingId as string;
  const professionalName = params.professionalName as string || 'Dr. Sarah Martin';
  const service = params.service as string || 'General Checkup';
  const price = params.price as string || '€45';
  const date = params.date as string || '2026-04-20';
  const time = params.time as string || '10:00';

  const [selectedCard, setSelectedCard] = useState<string>('new');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [saveCard, setSaveCard] = useState(true);

  const cardType = detectCardType(cardNumber);
  const isFormValid = cardNumber.replace(/\s/g, '').length >= 16 && cardName.length > 0 && expiry.length === 5 && cvv.length >= 3;

  const handlePay = async () => {
    if (!isFormValid && selectedCard === 'new') {
      Alert.alert('Invalid Card', 'Please fill in all card details correctly.');
      return;
    }

    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      Alert.alert(
        'Payment Successful!',
        `Your payment of ${price} has been processed successfully.`,
        [
          { 
            text: 'OK', 
            onPress: () => router.replace('/(tabs)/booking' as any)
          }
        ]
      );
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ThemedView style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={26} color="#0a7ea4" />
            </Pressable>
            <ThemedText type="defaultSemiBold" style={styles.headerTitle}>Payment</ThemedText>
            <View style={styles.headerPlaceholder} />
          </View>

          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
            {/* Order Summary Card */}
            <ThemedView style={styles.orderCard}>
              <View style={styles.orderHeader}>
                <Ionicons name="receipt" size={24} color="#0a7ea4" />
                <ThemedText type="defaultSemiBold" style={styles.orderTitle}>Order Summary</ThemedText>
              </View>
              
              <View style={styles.orderRow}>
                <ThemedText style={styles.orderLabel}>Service</ThemedText>
                <ThemedText style={styles.orderValue}>{service}</ThemedText>
              </View>
              
              <View style={styles.orderRow}>
                <ThemedText style={styles.orderLabel}>Professional</ThemedText>
                <ThemedText style={styles.orderValue}>{professionalName}</ThemedText>
              </View>
              
              <View style={styles.orderRow}>
                <ThemedText style={styles.orderLabel}>Date & Time</ThemedText>
                <ThemedText style={styles.orderValue}>{date} at {time}</ThemedText>
              </View>

              <View style={styles.orderDivider} />

              <View style={styles.totalRow}>
                <ThemedText type="defaultSemiBold" style={styles.totalLabel}>Total</ThemedText>
                <ThemedText type="defaultSemiBold" style={styles.totalPrice}>{price}</ThemedText>
              </View>
            </ThemedView>

            {/* Payment Methods */}
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Payment Method</ThemedText>

            {/* Saved Cards */}
            {MOCK_CARDS.map((card) => (
              <Pressable 
                key={card.id}
                style={[styles.cardOption, selectedCard === card.id && styles.cardOptionSelected]}
                onPress={() => setSelectedCard(card.id)}
              >
                <View style={styles.cardIconBox}>
                  <Ionicons name={getCardIcon(card.type)} size={28} color="#0a7ea4" />
                </View>
                <View style={styles.cardInfo}>
                  <ThemedText style={styles.cardType}>{card.type.toUpperCase()}</ThemedText>
                  <ThemedText style={styles.cardNumber}>•••• {card.last4}</ThemedText>
                </View>
                <ThemedText style={styles.cardExpiry}>Exp {card.expiry}</ThemedText>
                <View style={[styles.checkCircle, selectedCard === card.id && styles.checkCircleSelected]}>
                  {selectedCard === card.id && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
              </Pressable>
            ))}

            {/* New Card */}
            <Pressable 
              style={[styles.cardOption, selectedCard === 'new' && styles.cardOptionSelected]}
              onPress={() => setSelectedCard('new')}
            >
              <View style={styles.cardIconBox}>
                <Ionicons name="add-circle" size={28} color="#22c55e" />
              </View>
              <ThemedText style={styles.newCardText}>Add New Card</ThemedText>
              <View style={[styles.checkCircle, selectedCard === 'new' && styles.checkCircleSelected]}>
                {selectedCard === 'new' && <Ionicons name="checkmark" size={14} color="#fff" />}
              </View>
            </Pressable>

            {/* Card Form */}
            {selectedCard === 'new' && (
              <ThemedView style={styles.formCard}>
                <View style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>Card Number</ThemedText>
                  <View style={styles.inputWrapper}>
                    <Ionicons name={getCardIcon(cardType)} size={22} color="#0a7ea4" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="0000 0000 0000 0000"
                      placeholderTextColor="rgba(120,120,120,0.4)"
                      keyboardType="number-pad"
                      maxLength={19}
                      value={cardNumber}
                      onChangeText={(text) => setCardNumber(formatCardNumber(text))}
                    />
                  </View>
                </View>

                <View style={styles.inputGroup}>
                  <ThemedText style={styles.inputLabel}>Cardholder Name</ThemedText>
                  <View style={styles.inputWrapper}>
                    <TextInput
                      style={styles.input}
                      placeholder="John Doe"
                      placeholderTextColor="rgba(120,120,120,0.4)"
                      value={cardName}
                      onChangeText={setCardName}
                      autoCapitalize="words"
                    />
                  </View>
                </View>

                <View style={styles.rowInputs}>
                  <View style={[styles.inputGroup, { flex: 1 }]}>
                    <ThemedText style={styles.inputLabel}>Expiry Date</ThemedText>
                    <View style={styles.inputWrapper}>
                      <TextInput
                        style={styles.input}
                        placeholder="MM/YY"
                        placeholderTextColor="rgba(120,120,120,0.4)"
                        keyboardType="number-pad"
                        maxLength={5}
                        value={expiry}
                        onChangeText={(text) => {
                          const cleaned = text.replace(/[^0-9]/g, '');
                          if (cleaned.length >= 2) {
                            setExpiry(`${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`);
                          } else {
                            setExpiry(cleaned);
                          }
                        }}
                      />
                    </View>
                  </View>

                  <View style={[styles.inputGroup, { flex: 1 }]}>
                    <ThemedText style={styles.inputLabel}>CVV</ThemedText>
                    <View style={styles.inputWrapper}>
                      <TextInput
                        style={styles.input}
                        placeholder="123"
                        placeholderTextColor="rgba(120,120,120,0.4)"
                        keyboardType="number-pad"
                        maxLength={4}
                        secureTextEntry
                        value={cvv}
                        onChangeText={setCvv}
                      />
                      <Ionicons name="help-circle" size={20} color="rgba(120,120,120,0.4)" style={styles.cvvIcon} />
                    </View>
                  </View>
                </View>

                {/* Save Card Toggle */}
                <Pressable style={styles.saveToggle} onPress={() => setSaveCard(!saveCard)}>
                  <View style={[styles.checkbox, saveCard && styles.checkboxChecked]}>
                    {saveCard && <Ionicons name="checkmark" size={14} color="#fff" />}
                  </View>
                  <ThemedText style={styles.saveText}>Save card for future payments</ThemedText>
                </Pressable>
              </ThemedView>
            )}

            {/* Security Note */}
            <View style={styles.securityNote}>
              <Ionicons name="lock-closed" size={16} color="#22c55e" />
              <ThemedText style={styles.securityText}>Payments are secure and encrypted</ThemedText>
            </View>

            {/* Payment Logos */}
            <View style={styles.paymentLogos}>
              <View style={styles.logoBadge}><ThemedText style={styles.logoText}>VISA</ThemedText></View>
              <View style={styles.logoBadge}><ThemedText style={styles.logoText}>MC</ThemedText></View>
              <View style={styles.logoBadge}><ThemedText style={styles.logoText}>AMEX</ThemedText></View>
              <View style={styles.logoBadge}><ThemedText style={styles.logoText}>3D</ThemedText></View>
            </View>
          </ScrollView>

          {/* Pay Button */}
          <View style={styles.footer}>
            <AppButton 
              title={isProcessing ? '' : `Pay ${price}`}
              onPress={handlePay}
              disabled={isProcessing || (selectedCard === 'new' && !isFormValid)}
              size="lg"
            />
            {isProcessing && (
              <View style={styles.processingOverlay}>
                <ActivityIndicator color="#fff" size="small" />
              </View>
            )}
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
  scroll: {
    flex: 1,
    padding: 24,
  },
  orderCard: {
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.12)',
    marginBottom: 24,
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  orderTitle: {
    fontSize: 18,
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderLabel: {
    fontSize: 14,
    opacity: 0.6,
  },
  orderValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  orderDivider: {
    height: 1,
    backgroundColor: 'rgba(120,120,120,0.1)',
    marginVertical: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 18,
  },
  totalPrice: {
    fontSize: 24,
    color: '#22c55e',
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  cardOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.12)',
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  cardOptionSelected: {
    borderColor: '#0a7ea4',
    backgroundColor: 'rgba(10,126,164,0.04)',
  },
  cardIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(10,126,164,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
  },
  cardType: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  cardNumber: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 2,
  },
  cardExpiry: {
    fontSize: 13,
    opacity: 0.6,
  },
  newCardText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(120,120,120,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleSelected: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  formCard: {
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.12)',
    marginTop: 8,
    marginBottom: 20,
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.7,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.15)',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 54,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  cvvIcon: {
    marginLeft: 8,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 16,
  },
  saveToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'rgba(120,120,120,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#0a7ea4',
    borderColor: '#0a7ea4',
  },
  saveText: {
    fontSize: 14,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  securityText: {
    fontSize: 13,
    opacity: 0.6,
  },
  paymentLogos: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
  },
  logoBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(120,120,120,0.08)',
  },
  logoText: {
    fontSize: 11,
    fontWeight: '700',
    opacity: 0.5,
  },
  footer: {
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(120,120,120,0.1)',
    position: 'relative',
  },
  processingOverlay: {
    position: 'absolute',
    top: 16,
    left: 24,
    right: 24,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
