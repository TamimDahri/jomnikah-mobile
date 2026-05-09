import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { IMessage, SupportedLanguage } from '@jomnikah/shared';
import { colors, radius, spacing, typography } from '../theme';

interface Props {
  message: IMessage;
  isMine: boolean;
  preferredLanguage: SupportedLanguage;
}

const LANG_LABEL: Record<SupportedLanguage, string> = { ms: 'MS', th: 'TH', en: 'EN' };

export function MessageBubble({ message, isMine, preferredLanguage }: Props) {
  const [showTranslation, setShowTranslation] = useState(false);
  const hasTranslation = message.translations[preferredLanguage] && message.originalLanguage !== preferredLanguage;
  const displayText = showTranslation ? message.translations[preferredLanguage] : message.content;

  return (
    <View style={[styles.container, isMine ? styles.mine : styles.theirs]}>
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
        <Text style={[styles.text, isMine && styles.textMine]}>{displayText}</Text>
        {hasTranslation && (
          <TouchableOpacity onPress={() => setShowTranslation(!showTranslation)} style={styles.translateBtn}>
            <Text style={[styles.translateText, isMine && styles.translateTextMine]}>
              {showTranslation
                ? `Asal (${LANG_LABEL[message.originalLanguage]})`
                : `Terjemah (${LANG_LABEL[preferredLanguage]})`}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.time}>
        {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginVertical: 4, maxWidth: '80%' },
  mine: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  theirs: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  bubble: { borderRadius: radius.lg, padding: spacing.sm, paddingHorizontal: spacing.md },
  bubbleMine: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: colors.surface, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.border },
  text: { ...typography.body, lineHeight: 22 },
  textMine: { color: '#fff' },
  translateBtn: { marginTop: 4 },
  translateText: { fontSize: 11, color: colors.primaryLight, fontWeight: '600' },
  translateTextMine: { color: 'rgba(255,255,255,0.7)' },
  time: { ...typography.caption, marginTop: 2, marginHorizontal: 4 },
});
