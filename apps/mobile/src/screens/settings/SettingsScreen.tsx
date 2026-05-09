import React from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity } from 'react-native';
import { colors, spacing, radius, typography } from '../../theme';

export function SettingsScreen() {
  const [notifications, setNotifications] = React.useState(true);
  const [showOnline, setShowOnline] = React.useState(true);

  return (
    <View style={styles.root}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pemberitahuan</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Pemberitahuan Minat Baru</Text>
          <Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: colors.primary }} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privasi</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Tunjuk Status Dalam Talian</Text>
          <Switch value={showOnline} onValueChange={setShowOnline} trackColor={{ true: colors.primary }} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Apl</Text>
        {['Terma Perkhidmatan', 'Dasar Privasi', 'Hubungi Sokongan', 'Versi 1.0.0'].map((item) => (
          <TouchableOpacity key={item} style={styles.row}>
            <Text style={styles.rowLabel}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, gap: spacing.lg },
  section: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' },
  sectionTitle: { ...typography.label, padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { ...typography.body },
});
