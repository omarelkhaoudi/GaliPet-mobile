import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    TextInput,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';

type Message = {
  id: string;
  text: string;
  sender: 'me' | 'them';
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
};

type ConversationData = {
  id: string;
  name: string;
  online: boolean;
  avatar: string;
  messages: Message[];
};

const MOCK_CONVERSATION: ConversationData = {
  id: '1',
  name: 'Dr. Sarah Martin',
  online: true,
  avatar: 'S',
  messages: [
    { id: '1', text: 'Hello! How can I help you today?', sender: 'them', timestamp: '10:15' },
    { id: '2', text: 'Hi! I need to book an appointment for my dog', sender: 'me', timestamp: '10:20', status: 'read' },
    { id: '3', text: 'Of course! What seems to be the issue?', sender: 'them', timestamp: '10:22' },
    { id: '4', text: 'He has been limping since yesterday morning', sender: 'me', timestamp: '10:25', status: 'read' },
    { id: '5', text: 'I see. I have an opening tomorrow at 10am. Would that work?', sender: 'them', timestamp: '10:26' },
    { id: '6', text: 'Yes, that would be perfect!', sender: 'me', timestamp: '10:28', status: 'read' },
    { id: '7', text: 'Your appointment is confirmed for tomorrow at 10am', sender: 'them', timestamp: '10:30' },
  ],
};

function MessageBubble({ message }: { message: Message }) {
  const isMe = message.sender === 'me';

  return (
    <View style={[styles.bubbleContainer, isMe ? styles.bubbleRight : styles.bubbleLeft]}>
      <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
        <ThemedText style={[styles.messageText, isMe && styles.messageTextMe]}>
          {message.text}
        </ThemedText>
      </View>
      <View style={styles.metaRow}>
        <ThemedText style={styles.timestamp}>{message.timestamp}</ThemedText>
        {isMe && (
          <View style={styles.statusRow}>
            <Ionicons 
              name={message.status === 'read' ? 'checkmark-done' : 'checkmark'} 
              size={14} 
              color={message.status === 'read' ? '#0a7ea4' : 'rgba(120,120,120,0.5)'} 
            />
          </View>
        )}
      </View>
    </View>
  );
}

export default function Conversation() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>(MOCK_CONVERSATION.messages);
  const flatListRef = useRef<FlatList>(null);

  const sendMessage = () => {
    if (!message.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: message.trim(),
      sender: 'me',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'sent',
    };

    setMessages((prev) => [...prev, newMessage]);
    setMessage('');

    // Simulate reply after 1-2 seconds
    setTimeout(() => {
      const reply: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Thanks for your message! I will get back to you shortly.',
        sender: 'them',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, reply]);
    }, 1500);
  };

  useEffect(() => {
    // Scroll to bottom on mount
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: false });
    }, 100);
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ThemedView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={26} color="#0a7ea4" />
          </Pressable>

          <View style={styles.headerCenter}>
            <View style={styles.avatarWrapper}>
              <View style={[styles.avatar, { backgroundColor: '#0a7ea415' }]}>
                <ThemedText style={[styles.avatarText, { color: '#0a7ea4' }]}>{MOCK_CONVERSATION.avatar}</ThemedText>
              </View>
              {MOCK_CONVERSATION.online && (
                <View style={styles.onlineIndicator}>
                  <View style={styles.onlineInner} />
                </View>
              )}
            </View>
            <View style={styles.headerInfo}>
              <ThemedText type="defaultSemiBold" style={styles.headerName}>
                {MOCK_CONVERSATION.name}
              </ThemedText>
              <ThemedText style={styles.statusText}>
                {MOCK_CONVERSATION.online ? 'Online' : 'Offline'}
              </ThemedText>
            </View>
          </View>

          <Pressable style={styles.moreButton}>
            <Ionicons name="ellipsis-vertical" size={22} color="#0a7ea4" />
          </Pressable>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          renderItem={({ item }) => <MessageBubble message={item} />}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {/* Input */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          <View style={styles.inputContainer}>
            <Pressable style={styles.attachButton}>
              <Ionicons name="add-circle" size={28} color="#0a7ea4" />
            </Pressable>
            <Pressable style={styles.attachButton}>
              <Ionicons name="camera" size={24} color="#0a7ea4" />
            </Pressable>

            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Type a message..."
                placeholderTextColor="rgba(120,120,120,0.5)"
                value={message}
                onChangeText={setMessage}
                multiline
                maxLength={500}
              />
              <Pressable style={styles.emojiButton}>
                <Ionicons name="happy-outline" size={22} color="rgba(120,120,120,0.5)" />
              </Pressable>
            </View>

            <Pressable
              onPress={sendMessage}
              style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]}
              disabled={!message.trim()}
            >
              <Ionicons
                name="send"
                size={20}
                color={message.trim() ? '#fff' : 'rgba(120,120,120,0.5)'}
              />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(120,120,120,0.1)',
    backgroundColor: 'transparent',
  },
  backButton: {
    padding: 4,
    width: 40,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    justifyContent: 'center',
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  onlineInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22c55e',
  },
  headerInfo: {
    alignItems: 'center',
    gap: 2,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '700',
  },
  statusText: {
    fontSize: 12,
    opacity: 0.5,
  },
  moreButton: {
    padding: 4,
    width: 40,
    alignItems: 'flex-end',
  },
  messagesList: {
    padding: 16,
    gap: 12,
  },
  bubbleContainer: {
    maxWidth: '80%',
    marginBottom: 4,
  },
  bubbleLeft: {
    alignSelf: 'flex-start',
  },
  bubbleRight: {
    alignSelf: 'flex-end',
  },
  bubble: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  bubbleThem: {
    backgroundColor: 'rgba(120,120,120,0.08)',
    borderBottomLeftRadius: 6,
  },
  bubbleMe: {
    backgroundColor: '#0a7ea4',
    borderBottomRightRadius: 6,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  messageTextMe: {
    color: '#fff',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  timestamp: {
    fontSize: 11,
    opacity: 0.45,
    fontWeight: '500',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(120,120,120,0.1)',
    backgroundColor: 'transparent',
  },
  attachButton: {
    padding: 6,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(120,120,120,0.08)',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
  },
  input: {
    flex: 1,
    fontSize: 15,
    maxHeight: 80,
    paddingRight: 8,
  },
  emojiButton: {
    padding: 2,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#0a7ea4',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0a7ea4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  sendButtonDisabled: {
    backgroundColor: 'rgba(120,120,120,0.15)',
    shadowOpacity: 0,
    elevation: 0,
  },
});
