// Values from design-system/tokens.json (dark theme is the source of truth).
export const color = {
  surfaceSheet: '#1c1c1e',
  surfaceField: '#2c2c2e',
  surfaceControl: '#3a3a3c',
  ink: '#ffffff',
  inkMuted: '#98989e',
  inkPlaceholder: '#656569',
  accent: '#5050ba',
  onAccent: '#ffffff',
  controlOn: '#7c7cf0',
  onInk: '#1c1c1e',
  success: '#56b4e9',
  danger: '#d55e00',
  warning: '#e69f00',
  focusRing: '#ffffff',
  border: 'transparent',
} as const;

export const space = { 1: 4, 2: 8, 4: 16, inset: 18, 6: 24, 10: 40 } as const;
export const radius = { field: 26, sheet: 38, full: 999 } as const;
export const size = { row: 52, control: 44, icon: 20 } as const;

export const font = {
  body: { fontSize: 17, lineHeight: 22, fontWeight: '400' as const },
  label: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const },
  section: { fontSize: 20, lineHeight: 25, fontWeight: '600' as const },
  helper: { fontSize: 13, lineHeight: 18, fontWeight: '400' as const },
};
