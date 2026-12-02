import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { APPS, AppId, appById } from '../apps';
import { Icon } from '../Icon';
import { clearUsage, loadUsage, recordTap, topTool, Usage } from '../assistant';
import { color, font, radius, size, space } from '../theme';

type Props = {
  onOpenApp: (id: AppId) => void;
  onRun: (id: AppId) => void;
};

// Maps a tool name to the app that holds it, so "افعلها" can jump there.
function appForTool(tool: string): AppId | null {
  for (const app of APPS) if (app.icons.includes(tool)) return app.id;
  return null;
}

export function Home({ onOpenApp, onRun }: Props) {
  const [usage, setUsage] = useState<Usage>({});

  useEffect(() => {
    loadUsage().then(setUsage);
  }, []);

  const suggestion = topTool(usage);
  const suggestedApp = suggestion ? appForTool(suggestion) : null;

  // The one-tap action: open the app that holds the most-used tool, and count the tap.
  const doIt = useCallback(async () => {
    if (!suggestedApp || !suggestion) return;
    await recordTap(suggestion);
    setUsage(await loadUsage());
    onRun(suggestedApp);
  }, [suggestedApp, suggestion, onRun]);

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Text style={styles.title}>Chatnow</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={suggestedApp ? `افعلها: ${appById(suggestedApp).title}` : 'افعلها'}
        accessibilityState={{ disabled: !suggestedApp }}
        disabled={!suggestedApp}
        onPress={doIt}
        style={({ pressed }) => [styles.doIt, !suggestedApp && styles.doItOff, pressed && styles.pressed]}
      >
        <Text style={styles.doItLabel}>افعلها</Text>
        <Text style={styles.doItHint}>
          {suggestedApp
            ? `اقتراح ساعد: ${appById(suggestedApp).title}`
            : 'تبدأ أدوات ساعد بالاقتراح بعد أول استخدام.'}
        </Text>
      </Pressable>

      {APPS.map((app) => (
        <Pressable
          key={app.id}
          accessibilityRole="button"
          accessibilityLabel={app.title}
          onPress={() => onOpenApp(app.id)}
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        >
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>{app.title}</Text>
            <Text style={styles.cardCount}>{app.icons.length}</Text>
          </View>
          <View style={styles.row}>
            {app.icons.slice(0, 7).map((n) => (
              <View key={n} style={styles.glyph}>
                <Icon name={n} size={size.icon} tint={color.inkMuted} />
              </View>
            ))}
          </View>
        </Pressable>
      ))}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="مسح بيانات ساعد"
        onPress={async () => {
          await clearUsage();
          setUsage({});
        }}
        style={styles.reset}
      >
        <Text style={styles.resetLabel}>مسح بيانات ساعد من هذا الجهاز</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: space[4], gap: space[2] },
  title: { color: color.ink, fontSize: 22, lineHeight: 26, fontWeight: '600', marginBottom: space[2] },
  doIt: {
    height: 64,
    borderRadius: radius.field,
    backgroundColor: color.accent,
    justifyContent: 'center',
    paddingHorizontal: space.inset,
    marginBottom: space[2],
  },
  doItOff: { backgroundColor: color.surfaceControl },
  doItLabel: { color: color.onAccent, ...font.label, fontSize: 19 },
  doItHint: { color: color.onAccent, opacity: 0.85, ...font.helper, marginTop: 2 },
  card: {
    backgroundColor: color.surfaceField,
    borderRadius: radius.field,
    padding: space.inset,
    gap: space[2],
  },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: color.ink, ...font.section },
  cardCount: { color: color.inkMuted, ...font.helper },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  glyph: {
    width: size.control,
    height: size.control,
    borderRadius: radius.full,
    backgroundColor: color.surfaceControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.85 },
  reset: { alignSelf: 'center', paddingVertical: space[4], minHeight: size.control, justifyContent: 'center' },
  resetLabel: { color: color.inkMuted, ...font.helper },
});
