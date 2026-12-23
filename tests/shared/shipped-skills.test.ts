import { describe, expect, it } from 'bun:test';
import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { RUNTIME_REQUIRED_SKILLS, SHIPPED_SKILLS } from '../../src/shared/runtime-skills.js';

const SKILLS_DIR = join(import.meta.dir, '../../plugin/skills');

describe('shipped skills', () => {
  it('plugin/skills holds the memory-retrieval skills and nothing else', () => {
    expect(readdirSync(SKILLS_DIR).filter(name => name !== '.DS_Store').sort()).toEqual([...SHIPPED_SKILLS].sort());
  });

  it('every shipped skill can be loaded under its own name', () => {
    for (const name of SHIPPED_SKILLS) {
      const path = join(SKILLS_DIR, name, 'SKILL.md');
      expect(existsSync(path)).toBe(true);
      expect(readFileSync(path, 'utf-8')).toMatch(new RegExp(`^---\\r?\\nname: ${name}\\r?\\n`));
    }
  });

  it('ships every skill the running program reads', () => {
    const shipped: ReadonlySet<string> = new Set(SHIPPED_SKILLS);
    expect([...RUNTIME_REQUIRED_SKILLS].filter(name => !shipped.has(name))).toEqual([]);
  });
});
