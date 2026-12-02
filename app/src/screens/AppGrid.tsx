import React, { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppDef, SHARED_ICONS } from '../apps';
import { recordTap } from '../assistant';
import { Icon } from '../Icon';
import { color, font, radius, size, space } from '../theme';

type Props = {
  app: AppDef;
  onBack: () => void;
  onOpenSettings: () => void;
};

// Shows one of the five apps: its seven tools, plus the five shared icons on every screen.
export function AppGrid({ app, onBack, onOpenSettings }: Props) {
  const press = useCallback(
    async (tool: string, action?: () => void) => {
      await recordTap(tool);
      action?.();
    },
    [],
  );

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="رجوع" onPress={onBack} style={styles.back}>
          <Icon name="arrow-left" tint={color.ink} />
        </Pressable>
        <Text style={styles.title}>{app.title}</Text>
        <View style={styles.spacer} />
      </View>

      <Text style={styles.section}>أدوات {app.title}</Text>
      <View style={styles.grid}>
        {app.icons.map((n) => (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={n}
            onPress={() => press(n, n === 'settings' ? onOpenSettings : undefined)}
            style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
          >
            <Icon name={n} />
            <Text style={styles.tileLabel}>{n}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.section}>مشتركة</Text>
      <View style={styles.shared}>
        {SHARED_ICONS.map((n) => (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={n}
            onPress={() => press(n)}
            style={({ pressed }) => [styles.sharedBtn, pressed && styles.pressed]}
          >
            <Icon name={n} tint={color.ink} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: space[4], gap: space[4] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: {
    width: size.control,
    height: size.control,
    borderRadius: radius.full,
    backgroundColor: color.surfaceControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: color.ink, ...font.label, fontSize: 17 },
  spacer: { width: size.control },
  section: { color: color.ink, ...font.section },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  tile: {
    width: '31%',
    minHeight: 84,
    borderRadius: radius.field,
    backgroundColor: color.surfaceField,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space[1],
    padding: space[2],
  },
  tileLabel: { color: color.inkMuted, ...font.helper },
  shared: { flexDirection: 'row', justifyContent: 'space-between' },
  sharedBtn: {
    width: size.control,
    height: size.control,
    borderRadius: radius.full,
    backgroundColor: color.surfaceControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
});
