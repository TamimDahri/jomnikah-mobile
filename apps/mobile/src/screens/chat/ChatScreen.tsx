import React, { useEffect, useState, useRef } from 'react';
import {
  View, FlatList, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Text,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { messageApi } from '../../services/api';
import { getSocket, connectSocket } from '../../services/socket';
import { useAuthStore } from '../../store/authStore';
import { MessageBubble } from '../../components/MessageBubble';
import { colors, spacing, radius } from '../../theme';
import { IMessage, SupportedLanguage } from '@jomnikah/shared';

const LANG_OPTIONS: SupportedLanguage[] = ['ms', 'th', 'en'];
const LANG_LABEL: Record<SupportedLanguage, string> = { ms: 'BM', th: 'ไทย', en: 'EN' };

export function ChatScreen() {
  const route = useRoute<any>();
  const { matchId } = route.params;
  const user = useAuthStore((s) => s.user);
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [input, setInput] = useState('');
  const [preferredLang, setPreferredLang] = useState<SupportedLanguage>('ms');
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    messageApi.getMessages(matchId).then((res) => setMessages(res.data));

    let socket = getSocket();
    if (!socket) {
      connectSocket().then((s) => {
        s.emit('join_match', matchId);
        s.on('new_message', (msg: IMessage) => {
          setMessages((prev) => [...prev, msg]);
          flatListRef.current?.scrollToEnd();
        });
        s.on('user_typing', () => { setIsTyping(true); setTimeout(() => setIsTyping(false), 2000); });
      });
    } else {
      socket.emit('join_match', matchId);
      socket.on('new_message', (msg: IMessage) => {
        setMessages((prev) => [...prev, msg]);
        flatListRef.current?.scrollToEnd();
      });
    }

    return () => {
      getSocket()?.off('new_message');
      getSocket()?.off('user_typing');
    };
  }, [matchId]);

  function handleSend() {
    if (!input.trim()) return;
    getSocket()?.emit('send_message', { matchId, content: input.trim(), originalLanguage: preferredLang });
    setInput('');
  }

  function handleTyping() {
    getSocket()?.emit('typing', matchId);
    if (typingTimer.current) clearTimeout(typingTimer.current);
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={90}>
      <View style={styles.langBar}>
        {LANG_OPTIONS.map((lang) => (
          <TouchableOpacity
            key={lang}
            style={[styles.langChip, preferredLang === lang && styles.langChipActive]}
            onPress={() => setPreferredLang(lang)}
          >
            <Text style={[styles.langText, preferredLang === lang && styles.langTextActive]}>{LANG_LABEL[lang]}</Text>
          </TouchableOpacity>
        ))}
        <Text style={styles.langHint}>Bahasa pilihan</Text>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        renderItem={({ item }) => (
          <MessageBubble message={item} isMine={item.senderId === user?._id} preferredLanguage={preferredLang} />
        )}
      />

      {isTyping && <Text style={styles.typing}>Sedang menaip...</Text>}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={(v) => { setInput(v); handleTyping(); }}
          placeholder="Taip mesej..."
          placeholderTextColor={colors.textMuted}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={handleSend} activeOpacity={0.85}>
          <Ionicons name="send" size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  langBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.surface },
  langChip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.full, paddingVertical: 3, paddingHorizontal: 10 },
  langChipActive: { borderColor: colors.primary, backgroundColor: colors.surfaceAlt },
  langText: { fontSize: 12, color: colors.textMuted },
  langTextActive: { color: colors.primary, fontWeight: '700' },
  langHint: { fontSize: 11, color: colors.textMuted, marginLeft: 'auto' },
  messageList: { padding: spacing.md, gap: spacing.xs },
  typing: { fontSize: 12, color: colors.textMuted, paddingHorizontal: spacing.md, paddingBottom: 4 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, padding: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
  input: { flex: 1, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.sm, paddingHorizontal: spacing.md, fontSize: 15, color: colors.text, maxHeight: 100 },
  sendBtn: { width: 44, height: 44, borderRadius: radius.full, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});
