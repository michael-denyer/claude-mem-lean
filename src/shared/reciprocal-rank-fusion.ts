/**
 * Reciprocal rank fusion (Cormack et al. 2009) of keyword and semantic search.
 *
 * A row scores 1 / (k + rank) in each ranked list that holds it, rank counted
 * from 1, and its scores add up. A row both lists rank therefore outranks a row
 * only one of them ranks at the same place, and an exact keyword match that the
 * embedding ranks badly still competes on its keyword rank.
 *
 * The worker's relevance search uses it.
 */
import { epochMs } from './epoch-ms.js';

export const RRF_K = 60;

/**
 * Fuse ranked lists of one row kind. An equal score goes to the newer row, then the
 * higher id.
 */
export function fuseByReciprocalRank<T extends { id: number; created_at_epoch: number }>(
  lists: readonly (readonly T[])[],
  k: number = RRF_K,
  rowWeights?: readonly (readonly number[] | undefined)[],
): T[] {
  const fused = new Map<number, { row: T; score: number }>();
  lists.forEach((list, listIndex) => {
    const seen = new Set<number>();
    list.forEach((row, index) => {
      // A list ranks a row once: its first place is its rank.
      if (seen.has(row.id)) return;
      seen.add(row.id);
      const weight = rowWeights?.[listIndex]?.[index] ?? 1;
      const score = weight / (k + index + 1);
      const entry = fused.get(row.id);
      if (entry) entry.score += score;
      else fused.set(row.id, { row, score });
    });
  });
  return Array.from(fused.values())
    .sort((a, b) => b.score - a.score
      || epochMs(b.row.created_at_epoch) - epochMs(a.row.created_at_epoch)
      || b.row.id - a.row.id)
    .map(entry => entry.row);
}
