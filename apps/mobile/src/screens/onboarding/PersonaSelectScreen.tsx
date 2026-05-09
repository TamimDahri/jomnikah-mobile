import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParams } from '../../navigation/AuthNavigator';
import { colors, spacing, radius, typography } from '../../theme';

type Props = { navigation: NativeStackNavigationProp<AuthStackParams, 'PersonaSelect'> };

export function PersonaSelectScreen({ navigation }: Props) {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>Siapakah Anda?</Text>
      <Text style={styles.subtitle}>Pilih persona untuk menyesuaikan pengalaman anda</Text>
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ProfileSetup')}>
        <Text style={styles.emoji}>🧔</Text>
        <View>
          <Text style={styles.cardTitle}>Saya Lelaki</Text>
          <Text style={styles.cardDesc}>Mencari pasangan hidup</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ProfileSetup')}>
        <Text style={styles.emoji}>👩</Text>
        <View>
          <Text style={styles.cardTitle}>Saya Wanita</Text>
          <Text style={styles.cardDesc}>Mencari pasangan hidup</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ProfileSetup')}>
        <Text style={styles.emoji}>👨‍👧</Text>
        <View>
          <Text style={styles.cardTitle}>Saya Mahram / Wali</Text>
          <Text style={styles.cardDesc}>Mendaftarkan anak perempuan</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, padding: spacing.xl, justifyContent: 'center', gap: spacing.md },
  title: { ...typography.h1 },
  subtitle: { ...typography.bodySmall, marginBottom: spacing.lg },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.surface, borderRadius: radius.lg,
    padding: spacing.lg, borderWidth: 1.5, borderColor: colors.border,
  },
  emoji: { fontSize: 36 },
  cardTitle: { ...typography.h3 },
  cardDesc: { ...typography.bodySmall },
});
