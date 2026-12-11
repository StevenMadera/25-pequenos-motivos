const key = "calendar-day10-v1";
export interface Day10Saved { cursor: number; text: string; reply: string; completed: boolean; }
const empty: Day10Saved = { cursor: 0, text: "", reply: "", completed: false };
export function loadProgress(): Day10Saved {
  try { const raw = localStorage.getItem(key); return raw ? { ...empty, ...JSON.parse(raw) } : empty; } catch { return empty; }
}
export function saveProgress(value: Day10Saved) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Sigue en memoria */ } }
export function clearProgress() { try { localStorage.removeItem(key); } catch { /* Sigue en memoria */ } }
export function soundEnabled() { try { return localStorage.getItem(key + "-sound") !== "off"; } catch { return true; } }
export function saveSound(enabled: boolean) { try { localStorage.setItem(key + "-sound", enabled ? "on" : "off"); } catch { /* opcional */ } }
