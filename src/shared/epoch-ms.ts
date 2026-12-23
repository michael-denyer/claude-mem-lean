/**
 * The worker's import path for the mixed-unit epoch rule. The one definition
 * lives in src/ui/epoch-ms.ts, which imports nothing, so the viewer compiles
 * the same rule (see that file).
 */
export { epochMs } from '../ui/epoch-ms.js';

export const MILLIS_EPOCH_FLOOR = 1_000_000_000_000;

/**
 * Epoch columns hold mixed units historically: a few hundred legacy rows were
 * written in seconds, everything since in milliseconds. Normalize to ms in SQL
 * before any date math (10^12 ms ≈ 2001, 10^12 s ≈ year 33658 — no plausible
 * value is ambiguous). Must be applied INSIDE aggregate functions like MIN,
 * never outside.
 */
export function asMs(col: string): string {
  return `CASE WHEN ${col} < ${MILLIS_EPOCH_FLOOR} THEN ${col} * 1000 ELSE ${col} END`;
}
