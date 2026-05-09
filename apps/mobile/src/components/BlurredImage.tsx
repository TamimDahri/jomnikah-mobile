import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Image } from 'expo-image';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

interface Props {
  uri: string;
  isBlurred: boolean;
  width: number;
  height: number;
  onUnlockPress?: () => void;
  style?: object;
}

export function BlurredImage({ uri, isBlurred, width, height, onUnlockPress, style }: Props) {
  return (
    <View style={[{ width, height, borderRadius: radius.md, overflow: 'hidden' }, style]}>
      <Image source={{ uri }} style={{ width, height }} contentFit="cover" />
      {isBlurred && (
        <BlurView intensity={60} style={StyleSheet.absoluteFill}>
          <TouchableOpacity style={styles.lockOverlay} onPress={onUnlockPress} activeOpacity={0.8}>
            <View style={styles.lockBadge}>
              <Ionicons name="lock-closed" size={20} color={colors.primary} />
              <Text style={styles.lockText}>Buka Kunci</Text>
            </View>
          </TouchableOpacity>
        </BlurView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  lockOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadge: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: radius.full,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  lockText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 13,
  },
});
