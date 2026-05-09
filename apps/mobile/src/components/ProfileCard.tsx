import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { IProfile, COUNTRY_FLAGS } from '@jomnikah/shared';
import { BlurredImage } from './BlurredImage';
import { colors, radius, spacing, typography } from '../theme';

const CARD_WIDTH = (Dimensions.get('window').width - spacing.md * 3) / 2;

interface Props {
  profile: IProfile & { photos: Array<{ url: string; isBlurred?: boolean }> };
  onPress: () => void;
  onUnlockPhoto?: () => void;
}

const PURPOSE_LABEL: Record<string, string> = {
  monogamy: 'Monogami',
  polygamy: 'Poligami',
  open: 'Terbuka',
};

export function ProfileCard({ profile, onPress, onUnlockPhoto }: Props) {
  const primaryPhoto = profile.photos.find((p: any) => p.isPrimary) || profile.photos[0];
  const age = primaryPhoto
    ? Math.floor((Date.now() - new Date(profile.dateOfBirth).getTime()) / 31557600000)
    : 0;

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      {primaryPhoto ? (
        <BlurredImage
          uri={primaryPhoto.url}
          isBlurred={!!primaryPhoto.isBlurred}
          width={CARD_WIDTH}
          height={CARD_WIDTH * 1.3}
          onUnlockPress={onUnlockPhoto}
        />
      ) : (
        <View style={[styles.photoPlaceholder, { width: CARD_WIDTH, height: CARD_WIDTH * 1.3 }]}>
          <Text style={styles.placeholderEmoji}>👤</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {profile.name}, {Math.floor((Date.now() - new Date(profile.dateOfBirth).getTime()) / 31557600000)}
        </Text>
        <Text style={styles.location} numberOfLines={1}>
          {COUNTRY_FLAGS[profile.country]} {profile.city}
        </Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{PURPOSE_LABEL[profile.purposeToNikah]}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  photoPlaceholder: {
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: { fontSize: 48 },
  info: { padding: spacing.sm, gap: 4 },
  name: { ...typography.h3, fontSize: 15 },
  location: { ...typography.bodySmall },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.full,
    paddingVertical: 2,
    paddingHorizontal: 8,
    marginTop: 2,
  },
  badgeText: { fontSize: 11, color: colors.primary, fontWeight: '600' },
});
