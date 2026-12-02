// "Saed" (ساعد): a local usage counter. It never sends data anywhere.
// It counts taps per tool, stores the counts on the device, and suggests the most-used tool.
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'ssv7.usage.v1';

export type Usage = Record<string, number>;

export async function loadUsage(): Promise<Usage> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Usage) : {};
  } catch {
    return {};
  }
}

export async function recordTap(tool: string): Promise<void> {
  const usage = await loadUsage();
  usage[tool] = (usage[tool] ?? 0) + 1;
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(usage));
  } catch {
    // Storage can fail on a full device; the counter is a convenience, not required.
  }
}

export async function clearUsage(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

// Most-used tool, or null when nothing has been tapped yet.
export function topTool(usage: Usage): string | null {
  let best: string | null = null;
  let bestCount = 0;
  for (const [tool, count] of Object.entries(usage)) {
    if (count > bestCount) {
      best = tool;
      bestCount = count;
    }
  }
  return best;
}
