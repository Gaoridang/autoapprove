export const MANUAL_DURATION_MS = 222_000;
export const AUTO_DURATION_MS = 8_000;

export function formatClock(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes)}:${String(seconds).padStart(2, "0")}`;
}

export function savedMs(manualMs: number, autoMs: number): number {
  return Math.max(0, manualMs - autoMs);
}

export function timesFaster(manualMs: number, autoMs: number): number {
  if (autoMs <= 0) {
    return 0;
  }
  return Math.round(manualMs / autoMs);
}
