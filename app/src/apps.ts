// Five small apps, seven icons each, plus five shared icons that are always visible.
// 5 shared + 5 × 7 = 40 icons, the full set in design-system/assets/Icons.

export const SHARED_ICONS = ['close', 'check', 'plus', 'alert', 'info'] as const;

export type AppId = 'projects' | 'discover' | 'account' | 'navigate' | 'control';

export type AppDef = {
  id: AppId;
  title: string;
  icons: string[];
};

export const APPS: AppDef[] = [
  { id: 'projects', title: 'Projects', icons: ['home', 'edit', 'copy', 'trash', 'star', 'image', 'calendar'] },
  { id: 'discover', title: 'Discover', icons: ['search', 'filter', 'link', 'share', 'globe', 'eye', 'download'] },
  { id: 'account', title: 'Account', icons: ['user', 'lock', 'settings', 'bell', 'heart', 'help', 'upload'] },
  { id: 'navigate', title: 'Navigate', icons: ['arrow-left', 'arrow-right', 'arrow-up', 'arrow-down', 'chevron', 'chevron-left', 'chevron-down'] },
  { id: 'control', title: 'Control', icons: ['chevron-up', 'minus', 'menu', 'more', 'updown', 'clock', 'refresh'] },
];

export function appById(id: AppId): AppDef {
  const found = APPS.find((a) => a.id === id);
  if (!found) throw new Error(`Unknown app: ${id}`);
  return found;
}
