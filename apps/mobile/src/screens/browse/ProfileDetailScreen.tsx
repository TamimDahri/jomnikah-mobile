import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { profileApi } from '../../services/api';
import { useProfileStore } from '../../store/profileStore';
import { useAuthStore } from '../../store/authStore';
import { BlurredImage } from '../../components/BlurredImage';
import { PaywallModal } from '../../components/PaywallModal';
import { colors, spacing, radius, typography } from '../../theme';
import { COUNTRY_FLAGS, SubscriptionFeature } from '@jomnikah/shared';

export function ProfileDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation();
  const { profileId } = route.params;
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [paywallFeature, setPaywallFeature] = useState<SubscriptionFeature | null>(null);
  const sendInterest = useProfileStore((s) => s.sendInterest);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    profileApi.getById(profileId).then((res) => setProfile(res.data)).finally(() => setLoading(false));
  }, [profileId]);

  async function handleInterest() {
    try {
      const result = await sendInterest(profile.userId);
      Alert.alert(result.mutualMatch ? '🎉 Padanan!' : '✅ Minat Dihantar', result.mutualMatch ? 'Anda berdua berminat!' : 'Kami akan maklumkan mereka');
    } catch (err: any) {
      Alert.alert('Ralat', err.response?.data?.message || 'Cuba lagi');
    }
  }

  if (loading) return <ActivityIndicator style={{ flex: 1 }} color={colors.primary} />;
  if (!profile) return <View style={{ flex: 1 }} />;

  const age = Math.floor((Date.now() - new Date(profile.dateOfBirth).getTime()) / 31557600000);
  const primaryPhoto = profile.photos?.[0];

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      {primaryPhoto && (
        <BlurredImage
          uri={primaryPhoto.url}
          isBlurred={primaryPhoto.isBlurred}
          width={spacing.xl * 10}
          height={320}
          style={styles.heroBorder}
          onUnlockPress={() => setPaywallFeature('viewPhotos')}
        />
      )}

      <View style={styles.body}>
        <View style={styles.nameRow}>
          <View>
            <Text style={styles.name}>{profile.name}, {age}</Text>
            <Text style={styles.location}>{COUNTRY_FLAGS[profile.country]} {profile.city}</Text>
          </View>
          <TouchableOpacity style={styles.interestBtn} onPress={handleInterest} activeOpacity={0.85}>
            <Ionicons name="heart" size={20} color="#fff" />
            <Text style={styles.interestText}>Hantar Minat</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.badges}>
          {[
            { icon: '💍', label: profile.purposeToNikah === 'monogamy' ? 'Monogami' : profile.purposeToNikah === 'polygamy' ? 'Poligami' : 'Terbuka' },
            { icon: '📅', label: `Nikah ${profile.targetYearToMarry}` },
            { icon: '🕌', label: profile.religiosity || 'Islam' },
          ].map((b) => (
            <View key={b.label} style={styles.badge}>
              <Text>{b.icon} {b.label}</Text>
            </View>
          ))}
        </View>

        <Section title="Tentang Saya" content={profile.bio} />
        <Section title="Pendidikan" content={profile.education} />
        <Section title="Pekerjaan" content={profile.occupation} />

        {profile.dowryExpectation && <Section title="Jangkaan Mas Kahwin" content={profile.dowryExpectation} />}

        {profile.netWorthLocked ? (
          <TouchableOpacity style={styles.lockedRow} onPress={() => setPaywallFeature('viewNetWorth')}>
            <Ionicons name="lock-closed" size={18} color={colors.primary} />
            <Text style={styles.lockedText}>Kekayaan Bersih — Naik taraf untuk melihat</Text>
          </TouchableOpacity>
        ) : profile.netWorth ? (
          <Section title="Kekayaan Bersih" content={profile.netWorth} />
        ) : null}
      </View>

      <PaywallModal
        visible={!!paywallFeature}
        feature={paywallFeature || 'viewPhotos'}
        onClose={() => setPaywallFeature(null)}
        onUpgrade={() => { setPaywallFeature(null); (navigation as any).navigate('Subscription'); }}
      />
    </ScrollView>
  );
}

function Section({ title, content }: { title: string; content?: string }) {
  if (!content) return null;
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionContent}>{content}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: spacing.xxl },
  heroBorder: { borderRadius: 0 },
  body: { padding: spacing.lg, gap: spacing.lg },
  nameRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  name: { ...typography.h2 },
  location: { ...typography.bodySmall, marginTop: 4 },
  interestBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.primary, borderRadius: radius.full, paddingVertical: 10, paddingHorizontal: 16 },
  interestText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  badge: { backgroundColor: colors.surfaceAlt, borderRadius: radius.full, paddingVertical: 6, paddingHorizontal: 12 },
  section: { gap: 4 },
  sectionTitle: { ...typography.label },
  sectionContent: { ...typography.body, lineHeight: 24 },
  lockedRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.surfaceAlt, padding: spacing.md, borderRadius: radius.md },
  lockedText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
});
