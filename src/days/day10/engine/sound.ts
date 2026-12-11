let ctx: AudioContext | null = null;
let muted = false;
export function setMuted(value: boolean) { muted = value; }
function audio() { try { ctx ??= new AudioContext(); if (ctx.state === "suspended") void ctx.resume(); return ctx; } catch { return null; } }
export function sound(kind: "key" | "type" | "bell" | "return" | "stamp" = "type") {
  if (muted || document.hidden) return;
  const c = audio(); if (!c) return;
  const now = c.currentTime;
  try {
    const osc = c.createOscillator(), gain = c.createGain();
    osc.type = kind === "bell" ? "sine" : "triangle";
    osc.frequency.setValueAtTime(kind === "bell" ? 2400 : kind === "key" ? 88 : kind === "stamp" ? 68 : 620, now);
    if (kind === "bell") osc.frequency.exponentialRampToValueAtTime(900, now + .9);
    gain.gain.setValueAtTime(kind === "bell" ? .055 : .035, now);
    gain.gain.exponentialRampToValueAtTime(.0001, now + (kind === "bell" ? 1 : .075));
    osc.connect(gain); gain.connect(c.destination); osc.start(now); osc.stop(now + (kind === "bell" ? 1 : .08));
  } catch { /* Audio no disponible */ }
}
