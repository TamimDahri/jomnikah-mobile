import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useProfileStore } from '../../store/profileStore';
import { useAuthStore } from '../../store/authStore';
import { BlurredImage } from '../../components/BlurredImage';
import { PaywallModal } from '../../components/PaywallModal';
import { colors, spacing, radius, typography } from '../../theme';
import { IMatch, COUNTRY_FLAGS } from '@jomnikah/shared';

const TABS = ['pending', 'accepted'] as const;
const TAB_LABELS = { pending: 'Menunggu', accepted: 'Padanan' };

export function MatchesScreen() {
  const navigation = useNavigation<any>();
  const { matches, fetchMatches, respondToMatch, isLoading } = useProfileStore();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<'pending' | 'accepted'>('pending');
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => { fetchMatches(tab); }, [tab]);

  const canChat = user?.subscription.features.includes('chat');
  const canViewPhotos = user?.subscription.features.includes('viewPhotos');

  function handleChatPress(match: IMatch) {
    if (!canChat) { setShowPaywall(true); return; }
    navigation.navigate('ChatTab', {
      screen: 'Chat',
      params: { matchId: match._id, name: (match as any).profile?.name },
    });
  }

  return (
    <View style={styles.root}>
      <View style={styles.tabs}>
        {TABS.map((t) => (
          <TouchableOpacity
            key={t} style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{TAB_LABELS[t]}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={matches}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={() => fetchMatches(tab)} tintColor={colors.primary} />}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const profile = (item as any).profile;
          const photo = profile?.photos?.[0];
          return (
            <View style={styles.card}>
              {photo && (
                <BlurredImage
                  uri={photo.url}
                  isBlurred={!canViewPhotos}
                  width={60}
                  height={60}
                  style={styles.avatar}
                />
              )}
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{profile?.name}</Text>
                <Text style={styles.cardSub}>
                  {profile && COUNTRY_FLAGS[profile.country as keyof typeof COUNTRY_FLAGS]} {profile?.city}
                </Text>
              </View>
              {tab === 'pending' && item.fromUser !== user?._id && (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.success }]}
                    onPress={() => respondToMatch(item._id, 'accepted')}
                  >
                    <Ionicons name="checkmark" size={18} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.error }]}
                    onPress={() => respondToMatch(item._id, 'rejected')}
                  >
                    <Ionicons name="close" size={18} color="#fff" />
                  </TouchableOpacity>
                </View>
              )}
              {tab === 'accepted' && (
                <TouchableOpacity style={styles.chatBtn} onPress={() => handleChatPress(item)}>
                  <Ionicons name={canChat ? 'chatbubble' : 'lock-closed'} size={16} color="#fff" />
                  <Text style={styles.chatBtnText}>{canChat ? 'Mesej' : 'Buka'}</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>{tab === 'pending' ? '💌' : '💞'}</Text>
            <Text style={styles.emptyText}>{tab === 'pending' ? 'Tiada minat menunggu' : 'Tiada padanan lagi'}</Text>
          </View>
        }
      />

      <PaywallModal
        visible={showPaywall}
        feature="chat"
        onClose={() => setShowPaywall(false)}
        onUpgrade={() => { setShowPaywall(false); navigation.navigate('ProfileTab', { screen: 'Subscription' }); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, paddingVertical: spacing.md, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: colors.primary },
  tabText: { ...typography.body, color: colors.textMuted },
  tabTextActive: { color: colors.primary, fontWeight: '700' },
  list: { padding: spacing.md, gap: spacing.sm },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md },
  avatar: { borderRadius: radius.full },
  cardInfo: { flex: 1 },
  cardName: { ...typography.h3, fontSize: 16 },
  cardSub: { ...typography.bodySmall },
  actions: { flexDirection: 'row', gap: spacing.sm },
  actionBtn: { width: 36, height: 36, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  chatBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.primary, borderRadius: radius.full, paddingVertical: 8, paddingHorizontal: 12 },
  chatBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  empty: { alignItems: 'center', marginTop: spacing.xxl },
  emptyEmoji: { fontSize: 48 },
  emptyText: { ...typography.bodySmall, marginTop: spacing.md },
});
