import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Icon } from '../Icon';
import { color, font, radius, size, space } from '../theme';

type Props = { onBack: () => void };

// The Project Settings sheet from the source screenshot, built from the tokens.
export function ProjectSettings({ onBack }: Props) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [rtl, setRtl] = useState(false);
  const [showErr, setShowErr] = useState(false);
  const [saved, setSaved] = useState(false);

  const slug =
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 30) || 'your-app';
  const error = showErr && !title.trim();

  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <View style={styles.nav}>
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onBack} style={styles.round}>
          <Icon name="close" />
        </Pressable>
        <Text style={styles.navTitle}>Project Settings</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setShowErr(true);
            if (title.trim()) setSaved(true);
          }}
          style={styles.save}
        >
          <Text style={styles.saveLabel}>Save</Text>
        </Pressable>
      </View>

      <Text style={styles.section}>General</Text>
      <TextInput
        accessibilityLabel="Project Title"
        placeholder="Project Title"
        placeholderTextColor={color.inkPlaceholder}
        value={title}
        onChangeText={setTitle}
        style={[styles.field, error && styles.fieldError]}
      />
      {error ? (
        <Text style={styles.error} accessibilityRole="alert">
          Enter a project title.
        </Text>
      ) : null}
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Project Language</Text>
        <Text style={styles.rowValue}>English</Text>
      </View>
      <TextInput
        accessibilityLabel="Project Description"
        placeholder="Project Description"
        placeholderTextColor={color.inkPlaceholder}
        value={desc}
        onChangeText={setDesc}
        multiline
        style={[styles.field, styles.area]}
      />
      <Text style={styles.helper}>The information you add here will be used for SEO and social sharing.</Text>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Right-to-left layout</Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: rtl }}
          onPress={() => setRtl((v) => !v)}
          style={[styles.switch, rtl && styles.switchOn]}
        >
          <View style={[styles.knob, rtl && styles.knobOn]} />
        </Pressable>
      </View>
      <Text style={styles.helper}>Changes the layout for RTL languages like Arabic</Text>

      <Text style={[styles.section, { marginTop: space[6] }]}>Search Preview</Text>
      <View style={styles.serp}>
        <Text style={styles.serpTitle}>{title.trim() || 'Project Title'}</Text>
        <Text style={styles.serpUrl}>{slug}.chatnow.xyz</Text>
        <Text style={styles.serpDesc}>{desc.trim() || 'Your project description will go here'}</Text>
      </View>

      {saved ? <Text style={styles.helper}>Saved in this session. Nothing is sent to a server yet.</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: space[4], gap: space[2] },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 64 },
  round: {
    width: size.control,
    height: size.control,
    borderRadius: radius.full,
    backgroundColor: color.surfaceControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: { color: color.ink, ...font.label },
  save: {
    height: size.control,
    paddingHorizontal: space[6],
    borderRadius: radius.full,
    backgroundColor: color.accent,
    justifyContent: 'center',
  },
  saveLabel: { color: color.onAccent, ...font.label },
  section: { color: color.ink, ...font.section, marginTop: space[2] },
  field: {
    height: size.row,
    borderRadius: radius.field,
    backgroundColor: color.surfaceField,
    paddingHorizontal: space.inset,
    color: color.ink,
    ...font.body,
  },
  fieldError: { borderWidth: 2, borderColor: color.danger },
  area: { height: 156, paddingTop: 15, textAlignVertical: 'top' },
  error: { color: color.ink, ...font.helper, paddingHorizontal: space.inset },
  row: {
    height: size.row,
    borderRadius: radius.field,
    backgroundColor: color.surfaceField,
    paddingHorizontal: space.inset,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: { color: color.ink, ...font.body },
  rowValue: { color: color.ink, ...font.body },
  helper: { color: color.inkMuted, ...font.helper, paddingHorizontal: space[1] },
  switch: {
    width: 63,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: color.inkPlaceholder,
    padding: 2,
    justifyContent: 'center',
  },
  switchOn: { backgroundColor: color.controlOn },
  knob: { width: 37, height: 24, borderRadius: radius.full, backgroundColor: color.ink, alignSelf: 'flex-start' },
  knobOn: { alignSelf: 'flex-end' },
  serp: {
    backgroundColor: '#ffffff',
    borderRadius: radius.field,
    padding: 20,
    gap: 2,
  },
  serpTitle: { color: '#180ea4', fontSize: 17, lineHeight: 22 },
  serpUrl: { color: '#2a642a', fontSize: 15, lineHeight: 20 },
  serpDesc: { color: '#545454', fontSize: 15, lineHeight: 20 },
});
