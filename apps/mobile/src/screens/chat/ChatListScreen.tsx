import React, { useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useProfileStore } from '../../store/profileStore';
import { useAuthStore } from '../../store/authStore';
import { BlurredImage } from '../../components/BlurredImage';
import { PaywallModal } from '../../components/PaywallModal';
import { colors, spacing, radius, typography } from '../../theme';
import { COUNTRY_FLAGS } from '@jomnikah/shared';

export function ChatListScreen() {
  const navigation = useNavigation<any>();
  const { matches, fetchMatches } = useProfileStore();
  const user = useAuthStore((s) => s.user);
  const [showPaywall, setShowPaywall] = React.useState(false);
  const canChat = user?.subscription.features.includes('chat');
  const canViewPhotos = user?.subscription.features.includes('viewPhotos');

  useEffect(() => { fetchMatches('accepted'); }, []);

  return (
    <View style={styles.root}>
      {!canChat && (
        <TouchableOpacity style={styles.banner} onPress={() => setShowPaywall(true)}>
          <Text style={styles.bannerText}>🔒 Naik taraf untuk mula berbual dengan padanan anda</Text>
        </TouchableOpacity>
      )}
      <FlatList
        data={matches}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const profile = (item as any).profile;
          const photo = profile?.photos?.[0];
          return (
            <TouchableOpacity
              style={styles.row}
              onPress={() => {
                if (!canChat) { setShowPaywall(true); return; }
                navigation.navigate('Chat', { matchId: item._id, name: profile?.name });
              }}
            >
              {photo ? (
                <BlurredImage uri={photo.url} isBlurred={!canViewPhotos} width={52} height={52} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarPlaceholder]}>
                  <Text style={{ fontSize: 24 }}>👤</Text>
                </View>
              )}
              <View style={styles.info}>
                <Text style={styles.name}>{profile?.name}</Text>
                <Text style={styles.sub}>{profile && COUNTRY_FLAGS[profile.country as keyof typeof COUNTRY_FLAGS]} {profile?.city}</Text>
              </View>
              {!canChat && <Text style={styles.lock}>🔒</Text>}
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>💬</Text>
            <Text style={styles.emptyText}>Tiada padanan lagi. Hantar minat untuk mula!</Text>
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
  banner: { backgroundColor: colors.surfaceAlt, padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  bannerText: { color: colors.primary, fontWeight: '600', textAlign: 'center', fontSize: 13 },
  list: { padding: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md },
  avatar: { borderRadius: radius.full },
  avatarPlaceholder: { width: 52, height: 52, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { ...typography.h3, fontSize: 16 },
  sub: { ...typography.bodySmall },
  lock: { fontSize: 18 },
  empty: { alignItems: 'center', marginTop: spacing.xxl },
  emptyEmoji: { fontSize: 48 },
  emptyText: { ...typography.bodySmall, marginTop: spacing.md, textAlign: 'center' },
});
