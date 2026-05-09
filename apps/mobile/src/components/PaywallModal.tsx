import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SubscriptionFeature } from '@jomnikah/shared';
import { colors, spacing, radius, typography } from '../theme';

interface Props {
  visible: boolean;
  feature: SubscriptionFeature;
  onClose: () => void;
  onUpgrade: () => void;
}

const FEATURE_COPY: Record<SubscriptionFeature, { title: string; description: string; icon: string }> = {
  chat: {
    title: 'Mula Berbual',
    description: 'Naik taraf ke Premium untuk menghantar dan menerima mesej tanpa had.',
    icon: 'chatbubbles',
  },
  viewPhotos: {
    title: 'Lihat Foto Asal',
    description: 'Naik taraf ke Premium untuk melihat semua foto profil tanpa kabur.',
    icon: 'images',
  },
  viewNetWorth: {
    title: 'Lihat Kekayaan',
    description: 'Naik taraf ke Premium untuk melihat maklumat kewangan calon.',
    icon: 'cash',
  },
};

export function PaywallModal({ visible, feature, onClose, onUpgrade }: Props) {
  const copy = FEATURE_COPY[feature];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.iconWrap}>
            <Ionicons name={copy.icon as any} size={36} color={colors.primary} />
          </View>
          <Text style={styles.title}>{copy.title}</Text>
          <Text style={styles.description}>{copy.description}</Text>

          <View style={styles.planPreview}>
            <Ionicons name="star" size={16} color={colors.gold} />
            <Text style={styles.planText}>Jom Nikah Premium — RM49/bulan</Text>
          </View>

          <TouchableOpacity style={styles.upgradeBtn} onPress={onUpgrade} activeOpacity={0.85}>
            <Text style={styles.upgradeText}>Naik Taraf Sekarang</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onClose} style={styles.cancelBtn}>
            <Text style={styles.cancelText}>Mungkin Nanti</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  handle: { width: 40, height: 4, backgroundColor: colors.border, borderRadius: 2, marginBottom: spacing.sm },
  iconWrap: {
    width: 72, height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...typography.h2, textAlign: 'center' },
  description: { ...typography.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  planPreview: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.goldLight, paddingVertical: 8, paddingHorizontal: 16,
    borderRadius: radius.full,
  },
  planText: { fontSize: 13, fontWeight: '600', color: colors.gold },
  upgradeBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingVertical: 16,
    paddingHorizontal: 32,
    width: '100%',
    alignItems: 'center',
  },
  upgradeText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  cancelBtn: { paddingVertical: 8 },
  cancelText: { color: colors.textMuted, fontSize: 14 },
});
