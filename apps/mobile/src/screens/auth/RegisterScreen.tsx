import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Alert, ScrollView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParams } from '../../navigation/AuthNavigator';
import { useAuthStore } from '../../store/authStore';
import { Persona } from '@jomnikah/shared';
import { colors, spacing, radius, typography } from '../../theme';

type Props = { navigation: NativeStackNavigationProp<AuthStackParams, 'Register'> };

const PERSONAS: { value: Persona; label: string; desc: string; emoji: string }[] = [
  { value: 'man', label: 'Lelaki', desc: 'Sedang mencari pasangan', emoji: '🧔' },
  { value: 'woman', label: 'Wanita', desc: 'Sedang mencari pasangan', emoji: '👩' },
  { value: 'mahram', label: 'Mahram / Wali', desc: 'Mendaftarkan anak perempuan', emoji: '👨‍👧' },
];

export function RegisterScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [persona, setPersona] = useState<Persona | null>(null);
  const [loading, setLoading] = useState(false);
  const register = useAuthStore((s) => s.register);

  async function handleRegister() {
    if (!email || !phone || !password || !persona) {
      Alert.alert('Sila isi semua maklumat dan pilih persona');
      return;
    }
    setLoading(true);
    try {
      await register({ email: email.trim(), phone: phone.trim(), password, persona });
      navigation.navigate('ProfileSetup');
    } catch (err: any) {
      Alert.alert('Pendaftaran gagal', err.response?.data?.message || 'Cuba lagi');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Buat Akaun</Text>
        <Text style={styles.subtitle}>Mulakan perjalanan mencari jodoh anda</Text>

        <Text style={styles.sectionLabel}>Saya adalah...</Text>
        <View style={styles.personaRow}>
          {PERSONAS.map((p) => (
            <TouchableOpacity
              key={p.value}
              style={[styles.personaCard, persona === p.value && styles.personaSelected]}
              onPress={() => setPersona(p.value)}
            >
              <Text style={styles.personaEmoji}>{p.emoji}</Text>
              <Text style={[styles.personaLabel, persona === p.value && styles.personaLabelSelected]}>{p.label}</Text>
              <Text style={styles.personaDesc}>{p.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.form}>
          {[
            { label: 'E-mel', value: email, setter: setEmail, keyboard: 'email-address' as const, placeholder: 'nama@email.com' },
            { label: 'Nombor Telefon', value: phone, setter: setPhone, keyboard: 'phone-pad' as const, placeholder: '+60 12-345 6789' },
            { label: 'Kata Laluan', value: password, setter: setPassword, keyboard: 'default' as const, placeholder: '••••••••', secure: true },
          ].map((field) => (
            <View key={field.label}>
              <Text style={styles.label}>{field.label}</Text>
              <TextInput
                style={styles.input}
                value={field.value}
                onChangeText={field.setter}
                placeholder={field.placeholder}
                keyboardType={field.keyboard}
                secureTextEntry={field.secure}
                autoCapitalize="none"
                placeholderTextColor={colors.textMuted}
              />
            </View>
          ))}

          <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
            <Text style={styles.btnText}>{loading ? 'Mendaftar...' : 'Daftar'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.link}>
            <Text style={styles.linkText}>Sudah ada akaun? <Text style={styles.linkBold}>Log Masuk</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.xl, paddingTop: spacing.xxl },
  title: { ...typography.h1 },
  subtitle: { ...typography.bodySmall, marginTop: 4, marginBottom: spacing.xl },
  sectionLabel: { ...typography.label, marginBottom: spacing.sm },
  personaRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  personaCard: {
    flex: 1, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.lg,
    padding: spacing.sm, alignItems: 'center', gap: 4, backgroundColor: colors.surface,
  },
  personaSelected: { borderColor: colors.primary, backgroundColor: colors.surfaceAlt },
  personaEmoji: { fontSize: 28 },
  personaLabel: { fontWeight: '700', fontSize: 13, color: colors.text },
  personaLabelSelected: { color: colors.primary },
  personaDesc: { fontSize: 10, color: colors.textMuted, textAlign: 'center' },
  form: { gap: spacing.sm },
  label: { ...typography.label, marginTop: spacing.sm },
  input: {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md,
    padding: spacing.md, fontSize: 16, color: colors.text, backgroundColor: colors.surface,
  },
  btn: { backgroundColor: colors.primary, borderRadius: radius.full, padding: spacing.md, alignItems: 'center', marginTop: spacing.md },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  link: { alignItems: 'center', marginTop: spacing.md },
  linkText: { ...typography.bodySmall },
  linkBold: { color: colors.primary, fontWeight: '700' },
});
