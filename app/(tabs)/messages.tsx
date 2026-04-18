import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const AVATAR_COLORS = ['#0a7ea4', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6'];

type Conversation = {
  id: string;
  name: string;
  avatar?: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  online?: boolean;
};

const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: '1',
    name: 'Dr. Sarah Martin',
    lastMessage: 'Your appointment is confirmed for tomorrow at 10am',
    timestamp: '10:30',
    unread: 2,
    online: true,
  },
  {
    id: '2',
    name: 'Marie Dubois',
    lastMessage: 'Thanks for the booking! See you soon',
    timestamp: 'Yesterday',
    unread: 0,
  },
  {
    id: '3',
    name: 'John Walker',
    lastMessage: 'I can walk your dog on Saturday afternoon',
    timestamp: 'Yesterday',
    unread: 1,
    online: true,
  },
  {
    id: '4',
    name: 'Pierre Leroy',
    lastMessage: 'Great progress with the training! Keep it up',
    timestamp: 'Mon',
    unread: 0,
  },
  {
    id: '5',
    name: 'Gali\'Pet Support',
    lastMessage: 'How can we help you today?',
    timestamp: 'Sun',
    unread: 0,
  },
];

function getAvatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function ConversationItem({ item, onPress }: { item: Conversation; onPress: () => void }) {
  const avatarColor = getAvatarColor(item.name);
  const isUnread = item.unread > 0;
  
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}>
      <View style={[styles.avatar, { backgroundColor: `${avatarColor}20` }]}>
        <ThemedText style={[styles.avatarText, { color: avatarColor }]}>{item.name.charAt(0)}</ThemedText>
        {item.online && (
          <View style={[styles.onlineIndicator, { borderColor: avatarColor }]}>
            <View style={styles.onlineDot} />
          </View>
        )}
      </View>
      
      <View style={styles.content}>
        <View style={styles.row}>
          <ThemedText type="defaultSemiBold" style={[styles.name, isUnread && styles.nameUnread]} numberOfLines={1}>
            {item.name}
          </ThemedText>
          <ThemedText style={[styles.timestamp, isUnread && styles.timestampUnread]}>
            {item.timestamp}
          </ThemedText>
        </View>
        
        <View style={styles.row}>
          <ThemedText style={[styles.lastMessage, isUnread && styles.lastMessageUnread]} numberOfLines={1}>
            {item.lastMessage}
          </ThemedText>
          {item.unread > 0 && (
            <View style={[styles.badge, { backgroundColor: avatarColor }]}>
              <ThemedText style={styles.badgeText}>{item.unread}</ThemedText>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

export default function Messages() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <ThemedText type="title" style={styles.title}>Messages</ThemedText>
              <ThemedText style={styles.subtitle}>{MOCK_CONVERSATIONS.length} conversations</ThemedText>
            </View>
            <Pressable style={styles.newMessageBtn}>
              <Ionicons name="create-outline" size={22} color="#0a7ea4" />
            </Pressable>
          </View>
        </View>

        <FlatList
          data={MOCK_CONVERSATIONS}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <ConversationItem
              item={item}
              onPress={() => router.push('/conversation' as any)}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <ThemedView style={styles.empty}>
              <View style={styles.emptyIcon}>
                <Ionicons name="chatbubble-ellipses-outline" size={48} color="#0a7ea4" />
              </View>
              <ThemedText style={styles.emptyText}>No messages yet</ThemedText>
              <ThemedText style={styles.emptySubtext}>
                Start chatting with professionals after booking
              </ThemedText>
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
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 16,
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
  newMessageBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(10,126,164,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    marginVertical: 2,
  },
  itemPressed: {
    backgroundColor: 'rgba(120,120,120,0.05)',
    transform: [{ scale: 0.99 }],
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '700',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#fff',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
  },
  content: {
    flex: 1,
    gap: 5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    fontSize: 16,
    flex: 1,
    fontWeight: '600',
    opacity: 0.85,
  },
  nameUnread: {
    fontWeight: '700',
    opacity: 1,
  },
  timestamp: {
    fontSize: 12,
    opacity: 0.45,
    fontWeight: '500',
  },
  timestampUnread: {
    opacity: 0.7,
    color: '#0a7ea4',
  },
  lastMessage: {
    fontSize: 14,
    opacity: 0.55,
    flex: 1,
    fontWeight: '500',
  },
  lastMessageUnread: {
    opacity: 0.85,
    fontWeight: '600',
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(120,120,120,0.08)',
    marginLeft: 84,
    marginRight: 12,
  },
  empty: {
    marginTop: 80,
    padding: 32,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.15)',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 24,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(10,126,164,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    opacity: 0.85,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.5,
    textAlign: 'center',
    lineHeight: 20,
  },
});
