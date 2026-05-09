import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { subscriptionApi } from '../../services/api';
import { colors, spacing, radius, typography } from '../../theme';

const PLANS = [
  {
    id: 'free',
    name: 'Percuma',
    price: 'RM0',
    period: 'selamanya',
    features: ['Buat profil', 'Cari sehingga 20 profil/hari', 'Hantar & terima minat'],
    locked: ['Berbual', 'Lihat foto asal', 'Lihat kekayaan bersih'],
    color: colors.textSecondary,
    highlight: false,
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 'RM49',
    period: 'sebulan',
    features: ['Semua dalam Percuma', 'Berbual tanpa had', 'Lihat foto asal', 'Lihat kekayaan bersih', 'Profil ditonjolkan', 'Sokongan 24/7'],
    locked: [],
    color: colors.primary,
    highlight: true,
  },
  {
    id: 'family',
    name: 'Keluarga',
    price: 'RM89',
    period: 'sebulan',
    features: ['Semua dalam Premium', 'Akaun wali/mahram', 'Kaunseling perkahwinan (1x/bln)', 'Pengurus akaun peribadi'],
    locked: [],
    color: colors.gold,
    highlight: false,
  },
];

export function SubscriptionScreen() {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState<string | null>(null);
  const currentPlan = user?.subscription.plan || 'free';

  async function handleUpgrade(planId: string) {
    if (planId === 'free' || planId === currentPlan) return;
    setLoading(planId);
    try {
      const res = await subscriptionApi.checkout(planId);
      await Linking.openURL(res.data.url);
    } catch {
      Alert.alert('Ralat', 'Tidak dapat memproses. Cuba lagi.');
    } finally {
      setLoading(null);
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <Text style={styles.title}>Pilih Pelan Anda</Text>
      <Text style={styles.subtitle}>Naik taraf untuk menikmati semua ciri Jom Nikah</Text>

      {PLANS.map((plan) => {
        const isCurrent = plan.id === currentPlan;
        const isHighlighted = plan.highlight;
        return (
          <View key={plan.id} style={[styles.card, isHighlighted && styles.cardHighlight]}>
            {isHighlighted && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularText}>⭐ PALING POPULAR</Text>
              </View>
            )}
            <View style={styles.cardHeader}>
              <View>
                <Text style={[styles.planName, { color: plan.color }]}>{plan.name}</Text>
                <View style={styles.priceRow}>
                  <Text style={[styles.price, isHighlighted && styles.priceWhite]}>{plan.price}</Text>
                  <Text style={[styles.period, isHighlighted && styles.periodWhite]}>/{plan.period}</Text>
                </View>
              </View>
              {isCurrent && <View style={styles.currentBadge}><Text style={styles.currentText}>Semasa</Text></View>}
            </View>

            <View style={styles.features}>
              {plan.features.map((f) => (
                <View key={f} style={styles.featureRow}>
                  <Ionicons name="checkmark-circle" size={16} color={isHighlighted ? 'rgba(255,255,255,0.9)' : colors.success} />
                  <Text style={[styles.featureText, isHighlighted && styles.featureTextWhite]}>{f}</Text>
                </View>
              ))}
              {plan.locked.map((f) => (
                <View key={f} style={styles.featureRow}>
                  <Ionicons name="close-circle" size={16} color={isHighlighted ? 'rgba(255,255,255,0.4)' : colors.textMuted} />
                  <Text style={[styles.featureText, styles.featureLocked]}>{f}</Text>
                </View>
              ))}
            </View>

            {!isCurrent && plan.id !== 'free' && (
              <TouchableOpacity
                style={[styles.btn, isHighlighted ? styles.btnWhite : { backgroundColor: plan.color }]}
                onPress={() => handleUpgrade(plan.id)}
                disabled={loading === plan.id}
                activeOpacity={0.85}
              >
                <Text style={[styles.btnText, isHighlighted && styles.btnTextPrimary]}>
                  {loading === plan.id ? 'Memproses...' : plan.id === 'premium' ? 'Cuba 7 Hari Percuma' : 'Pilih Pelan Ini'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}

      <Text style={styles.footer}>Semua harga dalam RM termasuk cukai. Batalkan pada bila-bila masa.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  title: { ...typography.h1 },
  subtitle: { ...typography.bodySmall, marginBottom: spacing.md },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.md, borderWidth: 1.5, borderColor: colors.border },
  cardHighlight: { backgroundColor: colors.primary, borderColor: colors.primary },
  popularBadge: { alignSelf: 'flex-start', backgroundColor: colors.gold, borderRadius: radius.full, paddingVertical: 4, paddingHorizontal: 12 },
  popularText: { fontSize: 11, fontWeight: '700', color: '#fff' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  planName: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  priceRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, marginTop: 4 },
  price: { fontSize: 36, fontWeight: '800', color: colors.text },
  priceWhite: { color: '#fff' },
  period: { fontSize: 13, color: colors.textMuted, marginBottom: 6 },
  periodWhite: { color: 'rgba(255,255,255,0.7)' },
  currentBadge: { backgroundColor: colors.success, borderRadius: radius.full, paddingVertical: 4, paddingHorizontal: 10 },
  currentText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  features: { gap: spacing.sm },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  featureText: { ...typography.bodySmall, color: colors.text },
  featureTextWhite: { color: 'rgba(255,255,255,0.9)' },
  featureLocked: { color: colors.textMuted, textDecorationLine: 'line-through' },
  btn: { borderRadius: radius.full, padding: spacing.md, alignItems: 'center' },
  btnWhite: { backgroundColor: '#fff' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  btnTextPrimary: { color: colors.primary },
  footer: { ...typography.caption, textAlign: 'center', marginTop: spacing.md },
});
