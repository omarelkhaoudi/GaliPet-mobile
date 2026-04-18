import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AppButton } from '@/components/ui/app-button';

type PaymentMethod = {
  id: string;
  type: 'visa' | 'mastercard' | 'amex';
  last4: string;
  expiry: string;
  isDefault: boolean;
};

const INITIAL_CARDS: PaymentMethod[] = [
  { id: '1', type: 'visa', last4: '4242', expiry: '12/27', isDefault: true },
  { id: '2', type: 'mastercard', last4: '8888', expiry: '09/26', isDefault: false },
];

function getCardIcon(type: string) {
  const icons: Record<string, any> = {
    visa: 'card',
    mastercard: 'card',
    amex: 'card',
  };
  return icons[type] || 'card';
}

function getCardColor(type: string): string {
  switch (type) {
    case 'visa': return '#1a1f71';
    case 'mastercard': return '#eb001b';
    case 'amex': return '#006fcf';
    default: return '#0a7ea4';
  }
}

export default function Wallet() {
  const router = useRouter();
  const [cards, setCards] = useState<PaymentMethod[]>(INITIAL_CARDS);
  const [showAddCard, setShowAddCard] = useState(false);
  
  // New card form
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, '').replace(/[^0-9]/g, '');
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(' ') : cleaned;
  };

  const detectCardType = (number: string): 'visa' | 'mastercard' | 'amex' => {
    const clean = number.replace(/\s/g, '');
    if (clean.startsWith('4')) return 'visa';
    if (/^5[1-5]/.test(clean)) return 'mastercard';
    if (/^3[47]/.test(clean)) return 'amex';
    return 'visa';
  };

  const setDefaultCard = (id: string) => {
    setCards(prev => prev.map(card => ({
      ...card,
      isDefault: card.id === id
    })));
  };

  const deleteCard = (id: string) => {
    Alert.alert(
      'Remove Card',
      'Are you sure you want to remove this payment method?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => setCards(prev => prev.filter(c => c.id !== id))
        },
      ]
    );
  };

  const addCard = () => {
    if (cardNumber.replace(/\s/g, '').length < 16 || !expiry || !cvv) {
      Alert.alert('Invalid Card', 'Please fill in all card details.');
      return;
    }

    const newCard: PaymentMethod = {
      id: Date.now().toString(),
      type: detectCardType(cardNumber),
      last4: cardNumber.replace(/\s/g, '').slice(-4),
      expiry,
      isDefault: cards.length === 0,
    };

    setCards(prev => [...prev, newCard]);
    setShowAddCard(false);
    setCardNumber('');
    setCardName('');
    setExpiry('');
    setCvv('');
    Alert.alert('Success', 'Your card has been added successfully.');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={26} color="#0a7ea4" />
          </Pressable>
          <ThemedText type="defaultSemiBold" style={styles.headerTitle}>Payment Methods</ThemedText>
          <View style={styles.headerPlaceholder} />
        </View>

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Balance Card */}
          <ThemedView style={styles.balanceCard}>
            <View style={styles.balanceHeader}>
              <Ionicons name="wallet" size={24} color="#0a7ea4" />
              <ThemedText type="defaultSemiBold" style={styles.balanceTitle}>Gali'Pay</ThemedText>
            </View>
            <ThemedText style={styles.balanceLabel}>Available Balance</ThemedText>
            <ThemedText type="title" style={styles.balanceAmount}>€0.00</ThemedText>
            <View style={styles.balanceActions}>
              <Pressable style={styles.balanceActionBtn}>
                <Ionicons name="add" size={20} color="#fff" />
                <ThemedText style={styles.balanceActionText}>Top Up</ThemedText>
              </Pressable>
              <Pressable style={[styles.balanceActionBtn, styles.balanceActionBtnOutline]}>
                <Ionicons name="arrow-down" size={20} color="#0a7ea4" />
                <ThemedText style={[styles.balanceActionText, styles.balanceActionTextOutline]}>Withdraw</ThemedText>
              </Pressable>
            </View>
          </ThemedView>

          {/* Saved Cards Section */}
          <View style={styles.sectionHeader}>
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Saved Cards</ThemedText>
            <ThemedText style={styles.cardCount}>{cards.length} cards</ThemedText>
          </View>

          {cards.map((card) => (
            <ThemedView key={card.id} style={styles.cardItem}>
              <View style={[styles.cardVisual, { backgroundColor: getCardColor(card.type) }]}>
                <Ionicons name={getCardIcon(card.type)} size={32} color="rgba(255,255,255,0.9)" />
                <View style={styles.cardChip}>
                  <View style={styles.cardChipInner} />
                </View>
                <ThemedText style={styles.cardVisualNumber}>•••• •••• •••• {card.last4}</ThemedText>
                <View style={styles.cardVisualBottom}>
                  <ThemedText style={styles.cardVisualExpiry}>EXP {card.expiry}</ThemedText>
                  <ThemedText style={styles.cardVisualType}>{card.type.toUpperCase()}</ThemedText>
                </View>
              </View>
              
              <View style={styles.cardActions}>
                {card.isDefault ? (
                  <View style={styles.defaultBadge}>
                    <Ionicons name="checkmark-circle" size={14} color="#22c55e" />
                    <ThemedText style={styles.defaultText}>Default</ThemedText>
                  </View>
                ) : (
                  <Pressable onPress={() => setDefaultCard(card.id)}>
                    <ThemedText style={styles.setDefaultText}>Set as Default</ThemedText>
                  </Pressable>
                )}
                <Pressable onPress={() => deleteCard(card.id)} style={styles.deleteBtn}>
                  <Ionicons name="trash-outline" size={20} color="#ef4444" />
                </Pressable>
              </View>
            </ThemedView>
          ))}

          {/* Add Card Button */}
          {!showAddCard && (
            <Pressable style={styles.addCardBtn} onPress={() => setShowAddCard(true)}>
              <View style={styles.addCardIcon}>
                <Ionicons name="add" size={28} color="#0a7ea4" />
              </View>
              <ThemedText type="defaultSemiBold" style={styles.addCardText}>Add New Card</ThemedText>
              <Ionicons name="chevron-forward" size={24} color="rgba(120,120,120,0.3)" />
            </Pressable>
          )}

          {/* Add Card Form */}
          {showAddCard && (
            <ThemedView style={styles.formCard}>
              <View style={styles.formHeader}>
                <ThemedText type="defaultSemiBold" style={styles.formTitle}>Add New Card</ThemedText>
                <Pressable onPress={() => setShowAddCard(false)}>
                  <Ionicons name="close" size={24} color="rgba(120,120,120,0.6)" />
                </Pressable>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Card Number</ThemedText>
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

              <View style={styles.inputGroup}>
                <ThemedText style={styles.inputLabel}>Cardholder Name</ThemedText>
                <TextInput
                  style={styles.input}
                  placeholder="John Doe"
                  placeholderTextColor="rgba(120,120,120,0.4)"
                  value={cardName}
                  onChangeText={setCardName}
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.rowInputs}>
                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <ThemedText style={styles.inputLabel}>Expiry</ThemedText>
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

                <View style={[styles.inputGroup, { flex: 1 }]}>
                  <ThemedText style={styles.inputLabel}>CVV</ThemedText>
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
                </View>
              </View>

              <AppButton 
                title="Add Card" 
                onPress={addCard}
                size="md"
                style={{ marginTop: 8 }}
              />
            </ThemedView>
          )}

          {/* Payment History */}
          <View style={styles.sectionHeader}>
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>Recent Transactions</ThemedText>
          </View>

          <View style={styles.transactionsList}>
            {[
              { id: '1', service: 'General Checkup', pro: 'Dr. Sarah Martin', amount: '-€45', date: 'Today', type: 'debit' },
              { id: '2', service: 'Refund - Cancelled Walk', pro: 'John Walker', amount: '+€25', date: 'Yesterday', type: 'credit' },
              { id: '3', service: 'Top Up', pro: 'Wallet', amount: '+€100', date: 'Apr 10', type: 'credit' },
            ].map((tx) => (
              <View key={tx.id} style={styles.transactionItem}>
                <View style={[styles.txIcon, tx.type === 'credit' ? styles.txIconCredit : styles.txIconDebit]}>
                  <Ionicons 
                    name={tx.type === 'credit' ? 'arrow-down' : 'arrow-up'} 
                    size={18} 
                    color={tx.type === 'credit' ? '#22c55e' : '#ef4444'} 
                  />
                </View>
                <View style={styles.txInfo}>
                  <ThemedText type="defaultSemiBold" style={styles.txService}>{tx.service}</ThemedText>
                  <ThemedText style={styles.txPro}>{tx.pro}</ThemedText>
                </View>
                <View style={styles.txRight}>
                  <ThemedText type="defaultSemiBold" style={[styles.txAmount, tx.type === 'credit' ? styles.txAmountCredit : styles.txAmountDebit]}>
                    {tx.amount}
                  </ThemedText>
                  <ThemedText style={styles.txDate}>{tx.date}</ThemedText>
                </View>
              </View>
            ))}
          </View>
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
  balanceCard: {
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(10,126,164,0.2)',
    backgroundColor: 'rgba(10,126,164,0.04)',
    marginBottom: 24,
  },
  balanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  balanceTitle: {
    fontSize: 18,
  },
  balanceLabel: {
    fontSize: 13,
    opacity: 0.6,
  },
  balanceAmount: {
    fontSize: 36,
    marginTop: 4,
    marginBottom: 20,
  },
  balanceActions: {
    flexDirection: 'row',
    gap: 12,
  },
  balanceActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#0a7ea4',
    paddingVertical: 14,
    borderRadius: 14,
  },
  balanceActionBtnOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#0a7ea4',
  },
  balanceActionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  balanceActionTextOutline: {
    color: '#0a7ea4',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
  },
  cardCount: {
    fontSize: 14,
    opacity: 0.5,
  },
  cardItem: {
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.12)',
    marginBottom: 16,
    gap: 16,
  },
  cardVisual: {
    borderRadius: 16,
    padding: 20,
    aspectRatio: 1.7,
    justifyContent: 'space-between',
  },
  cardChip: {
    width: 40,
    height: 30,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardChipInner: {
    width: 30,
    height: 20,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  cardVisualNumber: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: 1,
  },
  cardVisualBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardVisualExpiry: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  cardVisualType: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(34,197,94,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  defaultText: {
    color: '#22c55e',
    fontSize: 12,
    fontWeight: '700',
  },
  setDefaultText: {
    color: '#0a7ea4',
    fontSize: 13,
    fontWeight: '600',
  },
  deleteBtn: {
    padding: 8,
  },
  addCardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(10,126,164,0.3)',
    marginBottom: 24,
  },
  addCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(10,126,164,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCardText: {
    flex: 1,
    fontSize: 15,
  },
  formCard: {
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.12)',
    marginBottom: 24,
    gap: 16,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  formTitle: {
    fontSize: 16,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.7,
  },
  input: {
    borderWidth: 1.5,
    borderColor: 'rgba(120,120,120,0.15)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 16,
  },
  transactionsList: {
    gap: 12,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(120,120,120,0.08)',
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIconCredit: {
    backgroundColor: 'rgba(34,197,94,0.1)',
  },
  txIconDebit: {
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  txInfo: {
    flex: 1,
    gap: 2,
  },
  txService: {
    fontSize: 14,
  },
  txPro: {
    fontSize: 12,
    opacity: 0.5,
  },
  txRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  txAmount: {
    fontSize: 15,
  },
  txAmountCredit: {
    color: '#22c55e',
  },
  txAmountDebit: {
    color: '#ef4444',
  },
  txDate: {
    fontSize: 12,
    opacity: 0.5,
  },
});
