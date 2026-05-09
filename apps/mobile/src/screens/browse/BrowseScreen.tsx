import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useProfileStore } from '../../store/profileStore';
import { useAuthStore } from '../../store/authStore';
import { ProfileCard } from '../../components/ProfileCard';
import { PaywallModal } from '../../components/PaywallModal';
import { colors, spacing, radius, typography } from '../../theme';
import { Country } from '@jomnikah/shared';

const COUNTRIES = [
  { value: '', label: 'Semua' },
  { value: 'MY', label: '🇲🇾 MY' },
  { value: 'TH', label: '🇹🇭 TH' },
  { value: 'SG', label: '🇸🇬 SG' },
];

export function BrowseScreen() {
  const navigation = useNavigation<any>();
  const { browseProfiles, fetchBrowseProfiles, sendInterest, isLoading } = useProfileStore();
  const user = useAuthStore((s) => s.user);
  const [country, setCountry] = useState('');
  const [paywallFeature, setPaywallFeature] = useState<'viewPhotos' | null>(null);

  useEffect(() => { fetchBrowseProfiles({ country: country || undefined }); }, [country]);

  const canViewPhotos = user?.subscription.features.includes('viewPhotos');

  async function handleSendInterest(toUserId: string) {
    const result = await sendInterest(toUserId);
    if (result.mutualMatch) {
      alert('🎉 Tahniah! Anda mempunyai padanan baru!');
    }
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.brand}>💍 Jom Nikah</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Settings')}>
          <Ionicons name="options-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        {COUNTRIES.map((c) => (
          <TouchableOpacity
            key={c.value}
            style={[styles.filterChip, country === c.value && styles.filterChipActive]}
            onPress={() => setCountry(c.value)}
          >
            <Text style={[styles.filterText, country === c.value && styles.filterTextActive]}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={browseProfiles}
        numColumns={2}
        keyExtractor={(item) => item._id}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={() => fetchBrowseProfiles({ country: country || undefined })} tintColor={colors.primary} />
        }
        renderItem={({ item }) => (
          <ProfileCard
            profile={item as any}
            onPress={() => navigation.navigate('ProfileDetail', { profileId: item._id })}
            onUnlockPhoto={() => setPaywallFeature('viewPhotos')}
          />
        )}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={styles.emptyText}>Tiada profil dijumpai</Text>
            </View>
          ) : null
        }
      />

      <PaywallModal
        visible={!!paywallFeature}
        feature={paywallFeature || 'viewPhotos'}
        onClose={() => setPaywallFeature(null)}
        onUpgrade={() => { setPaywallFeature(null); navigation.navigate('Subscription'); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, paddingTop: spacing.xl },
  brand: { fontSize: 20, fontWeight: '700', color: colors.primary },
  filterRow: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.md, marginBottom: spacing.sm },
  filterChip: { borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.full, paddingVertical: 4, paddingHorizontal: 12, backgroundColor: colors.surface },
  filterChipActive: { borderColor: colors.primary, backgroundColor: colors.surfaceAlt },
  filterText: { fontSize: 13, color: colors.textSecondary },
  filterTextActive: { color: colors.primary, fontWeight: '600' },
  row: { justifyContent: 'space-between', paddingHorizontal: spacing.md },
  list: { paddingBottom: spacing.xl, gap: spacing.md },
  empty: { alignItems: 'center', marginTop: spacing.xxl },
  emptyEmoji: { fontSize: 48 },
  emptyText: { ...typography.bodySmall, marginTop: spacing.md },
});
