import { describe, it, expect } from 'bun:test';
import { stripSystemReminderBlocks } from '../../src/utils/tag-stripping.js';

describe('stripSystemReminderBlocks', () => {
  it.each<[string, string, string]>([
    ['keeps tag-free text byte-identical (small)', 'lead </system-reminder> trail', 'lead </system-reminder> trail'],
    ['keeps tag-free text byte-identical (large, lookalike tags included)', 'a<system-reminderX>b</system-reminderX>c</system-reminder>d' + 'x'.repeat(2000), 'a<system-reminderX>b</system-reminderX>c</system-reminder>d' + 'x'.repeat(2000)],
    ['cuts well-formed blocks leftmost-first (small)', 'A<system-reminder>r</system-reminder>B', 'AB'],
    ['cuts well-formed blocks leftmost-first (large, stray close preserved)', 'a</system-reminder>b' + 'x<system-reminder>r0</system-reminder>y' + '<system-reminder>r1</system-reminder>y', 'a</system-reminder>bxyy'],
    ['pairs the leftmost open with the first close, nested open included (small)', 'A<system-reminder>a<system-reminder>b</system-reminder>c</system-reminder>B', 'Ac</system-reminder>B'],
    ['pairs the leftmost open with the first close, nested open included (large)', 'x<system-reminder>a<system-reminder>b</system-reminder>c</system-reminder>y' + '<system-reminder>d</system-reminder>z', 'xc</system-reminder>yz'],
    ['keeps the tail verbatim when an open has no close (small)', 'A<system-reminder>never closed', 'A<system-reminder>never closed'],
    ['keeps the tail verbatim when an open has no close (large)', 'A<system-reminder>r</system-reminder>B<system-reminder>x<system-reminder>y', 'AB<system-reminder>x<system-reminder>y'],
  ])('%s', (_name, input, expected) => {
    expect(stripSystemReminderBlocks(input)).toBe(expected);
  });
});
