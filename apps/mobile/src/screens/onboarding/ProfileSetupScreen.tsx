import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ScrollView, Alert,
} from 'react-native';
import { profileApi } from '../../services/api';
import { useAuthStore } from '../../store/authStore';
import { Country, PurposeToNikah } from '@jomnikah/shared';
import { colors, spacing, radius, typography } from '../../theme';

const COUNTRIES: { value: Country; label: string }[] = [
  { value: 'MY', label: '🇲🇾 Malaysia' },
  { value: 'TH', label: '🇹🇭 Thailand' },
  { value: 'SG', label: '🇸🇬 Singapura' },
  { value: 'ID', label: '🇮🇩 Indonesia' },
  { value: 'BN', label: '🇧🇳 Brunei' },
];

const PURPOSES: { value: PurposeToNikah; label: string }[] = [
  { value: 'monogamy', label: 'Monogami' },
  { value: 'polygamy', label: 'Poligami' },
  { value: 'open', label: 'Terbuka' },
];

export function ProfileSetupScreen({ navigation }: any) {
  const persona = useAuthStore((s) => s.user?.persona);
  const [form, setForm] = useState({
    name: '', dateOfBirth: '', country: '' as Country,
    city: '', ethnicity: '', bio: '', education: '', occupation: '',
    religiosity: '', purposeToNikah: '' as PurposeToNikah,
    targetYearToMarry: new Date().getFullYear() + 1,
    dowryExpectation: '', netWorth: '',
  });
  const [loading, setLoading] = useState(false);

  function set(key: string, value: any) { setForm((f) => ({ ...f, [key]: value })); }

  async function handleSubmit() {
    if (!form.name || !form.dateOfBirth || !form.country || !form.purposeToNikah) {
      Alert.alert('Sila lengkapkan maklumat wajib'); return;
    }
    setLoading(true);
    try {
      await profileApi.create(form);
      (navigation as any).reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch (err: any) {
      Alert.alert('Ralat', err.response?.data?.message || 'Cuba lagi');
    } finally { setLoading(false); }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Bina Profil Anda</Text>
      <Text style={styles.subtitle}>Maklumat ini membantu mencari padanan yang sesuai</Text>

      {[
        { label: 'Nama Penuh *', key: 'name', placeholder: 'Ahmad bin Ali' },
        { label: 'Tarikh Lahir * (YYYY-MM-DD)', key: 'dateOfBirth', placeholder: '1995-06-15' },
        { label: 'Bandar *', key: 'city', placeholder: 'Kuala Lumpur' },
        { label: 'Etnik', key: 'ethnicity', placeholder: 'Melayu' },
        { label: 'Pendidikan', key: 'education', placeholder: 'Sarjana Muda Kejuruteraan' },
        { label: 'Pekerjaan', key: 'occupation', placeholder: 'Jurutera Perisian' },
        { label: 'Kerohanian', key: 'religiosity', placeholder: 'Solat 5 waktu, aktif mengaji' },
        { label: 'Tentang Saya', key: 'bio', placeholder: 'Ceritakan tentang diri anda...' },
      ].map((field) => (
        <View key={field.key}>
          <Text style={styles.label}>{field.label}</Text>
          <TextInput
            style={[styles.input, field.key === 'bio' && styles.textarea]}
            value={(form as any)[field.key]}
            onChangeText={(v) => set(field.key, v)}
            placeholder={field.placeholder}
            placeholderTextColor={colors.textMuted}
            multiline={field.key === 'bio'}
            numberOfLines={field.key === 'bio' ? 3 : 1}
          />
        </View>
      ))}

      <Text style={styles.label}>Negara *</Text>
      <View style={styles.chipRow}>
        {COUNTRIES.map((c) => (
          <TouchableOpacity
            key={c.value}
            style={[styles.chip, form.country === c.value && styles.chipActive]}
            onPress={() => set('country', c.value)}
          >
            <Text style={[styles.chipText, form.country === c.value && styles.chipTextActive]}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Tujuan Nikah *</Text>
      <View style={styles.chipRow}>
        {PURPOSES.map((p) => (
          <TouchableOpacity
            key={p.value}
            style={[styles.chip, form.purposeToNikah === p.value && styles.chipActive]}
            onPress={() => set('purposeToNikah', p.value)}
          >
            <Text style={[styles.chipText, form.purposeToNikah === p.value && styles.chipTextActive]}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Sasaran Tahun Nikah</Text>
      <TextInput
        style={styles.input}
        value={String(form.targetYearToMarry)}
        onChangeText={(v) => set('targetYearToMarry', parseInt(v) || new Date().getFullYear())}
        keyboardType="number-pad"
        placeholder="2025"
        placeholderTextColor={colors.textMuted}
      />

      {persona === 'woman' && (
        <>
          <Text style={styles.label}>Jangkaan Mas Kahwin</Text>
          <TextInput
            style={styles.input}
            value={form.dowryExpectation}
            onChangeText={(v) => set('dowryExpectation', v)}
            placeholder="cth: RM5,000 + Cincin"
            placeholderTextColor={colors.textMuted}
          />
        </>
      )}

      {persona === 'man' && (
        <>
          <Text style={styles.label}>Kekayaan Bersih (dilihat oleh pelanggan premium)</Text>
          <TextInput
            style={styles.input}
            value={form.netWorth}
            onChangeText={(v) => set('netWorth', v)}
            placeholder="cth: RM100k–RM500k"
            placeholderTextColor={colors.textMuted}
          />
        </>
      )}

      <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading} activeOpacity={0.85}>
        <Text style={styles.btnText}>{loading ? 'Menyimpan...' : 'Simpan & Teruskan'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.sm },
  title: { ...typography.h1 },
  subtitle: { ...typography.bodySmall, marginBottom: spacing.lg },
  label: { ...typography.label, marginTop: spacing.sm },
  input: {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md,
    padding: spacing.md, fontSize: 16, color: colors.text, backgroundColor: colors.surface,
  },
  textarea: { height: 80, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: 4 },
  chip: {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.full,
    paddingVertical: 6, paddingHorizontal: 14, backgroundColor: colors.surface,
  },
  chipActive: { borderColor: colors.primary, backgroundColor: colors.surfaceAlt },
  chipText: { fontSize: 13, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '600' },
  btn: { backgroundColor: colors.primary, borderRadius: radius.full, padding: spacing.md, alignItems: 'center', marginTop: spacing.xl },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
