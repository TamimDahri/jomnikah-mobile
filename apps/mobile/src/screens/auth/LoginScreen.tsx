import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Alert, ScrollView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParams } from '../../navigation/AuthNavigator';
import { useAuthStore } from '../../store/authStore';
import { colors, spacing, radius, typography } from '../../theme';

type Props = { navigation: NativeStackNavigationProp<AuthStackParams, 'Login'> };

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);

  async function handleLogin() {
    if (!email || !password) { Alert.alert('Sila isi semua maklumat'); return; }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err: any) {
      Alert.alert('Log masuk gagal', err.response?.data?.message || 'Cuba lagi');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.logo}>💍</Text>
          <Text style={styles.brand}>Jom Nikah</Text>
          <Text style={styles.tagline}>Temui Jodoh Yang Sesuai</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>E-mel</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="nama@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor={colors.textMuted}
          />
          <Text style={styles.label}>Kata Laluan</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
            placeholderTextColor={colors.textMuted}
          />

          <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
            <Text style={styles.btnText}>{loading ? 'Masuk...' : 'Log Masuk'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.link}>
            <Text style={styles.linkText}>Belum ada akaun? <Text style={styles.linkBold}>Daftar</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.xl, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: spacing.xxl },
  logo: { fontSize: 56, marginBottom: spacing.sm },
  brand: { ...typography.h1, color: colors.primary, fontSize: 36 },
  tagline: { ...typography.bodySmall, marginTop: 4 },
  form: { gap: spacing.sm },
  label: { ...typography.label, marginTop: spacing.sm },
  input: {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md,
    padding: spacing.md, fontSize: 16, color: colors.text,
    backgroundColor: colors.surface,
  },
  btn: {
    backgroundColor: colors.primary, borderRadius: radius.full,
    padding: spacing.md, alignItems: 'center', marginTop: spacing.md,
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  link: { alignItems: 'center', marginTop: spacing.md },
  linkText: { ...typography.bodySmall },
  linkBold: { color: colors.primary, fontWeight: '700' },
});
