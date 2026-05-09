import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { authApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, radius, typography } from '../../theme';
import { COUNTRY_FLAGS } from '@jomnikah/shared';

export function MyProfileScreen() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    authApi.me().then((res) => setProfile(res.data.profile));
  }, []);

  const plan = user?.subscription.plan || 'free';
  const PLAN_COLOR = { free: colors.textSecondary, premium: colors.primary, family: colors.gold };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarEmoji}>{user?.persona === 'man' ? '🧔' : user?.persona === 'woman' ? '👩' : '👨‍👧'}</Text>
        </View>
        <Text style={styles.name}>{profile?.name || user?.email}</Text>
        {profile && (
          <Text style={styles.location}>{COUNTRY_FLAGS[profile.country]} {profile.city}</Text>
        )}
        <View style={[styles.planBadge, { borderColor: PLAN_COLOR[plan as keyof typeof PLAN_COLOR] }]}>
          <Text style={[styles.planText, { color: PLAN_COLOR[plan as keyof typeof PLAN_COLOR] }]}>
            {plan === 'free' ? 'Percuma' : plan === 'premium' ? '⭐ Premium' : '👨‍👧 Keluarga'}
          </Text>
        </View>
      </View>

      {profile && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Maklumat Profil</Text>
          {[
            { label: 'Tujuan Nikah', value: profile.purposeToNikah },
            { label: 'Sasaran Tahun', value: String(profile.targetYearToMarry) },
            { label: 'Pendidikan', value: profile.education },
            { label: 'Pekerjaan', value: profile.occupation },
            { label: 'Tentang Saya', value: profile.bio },
          ].filter((r) => r.value).map((row) => (
            <View key={row.label} style={styles.infoRow}>
              <Text style={styles.infoLabel}>{row.label}</Text>
              <Text style={styles.infoValue}>{row.value}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={styles.menu}>
        {[
          { icon: 'create-outline', label: 'Edit Profil', onPress: () => navigation.navigate('ProfileSetup') },
          { icon: 'diamond-outline', label: 'Langganan Saya', onPress: () => navigation.navigate('Subscription') },
          { icon: 'settings-outline', label: 'Tetapan', onPress: () => navigation.navigate('Settings') },
        ].map((item) => (
          <TouchableOpacity key={item.label} style={styles.menuItem} onPress={item.onPress}>
            <Ionicons name={item.icon as any} size={22} color={colors.text} />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={[styles.menuItem, styles.logoutItem]} onPress={logout}>
          <Ionicons name="log-out-outline" size={22} color={colors.error} />
          <Text style={[styles.menuLabel, { color: colors.error }]}>Log Keluar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  header: { alignItems: 'center', gap: spacing.sm },
  avatarPlaceholder: { width: 90, height: 90, borderRadius: radius.full, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 44 },
  name: { ...typography.h2 },
  location: { ...typography.bodySmall },
  planBadge: { borderWidth: 1.5, borderRadius: radius.full, paddingVertical: 4, paddingHorizontal: 14 },
  planText: { fontSize: 13, fontWeight: '700' },
  section: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  sectionTitle: { ...typography.label, marginBottom: 4 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: colors.border },
  infoLabel: { ...typography.bodySmall },
  infoValue: { ...typography.bodySmall, color: colors.text, fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
  menu: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  menuLabel: { ...typography.body },
  logoutItem: { borderBottomWidth: 0 },
});
