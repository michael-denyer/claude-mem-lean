/**
 * The one definition of a storable work-state field map, shared by the worker's
 * HTTP schema and the MCP-side grouped-write helper. No zod here: this module
 * must stay safe to import from the MCP server bundle.
 */
import type { WorkStateFields } from '../services/sqlite/work-state.js';
import { MAX_WORK_STATE_FIELDS_JSON_CHARS } from '../services/work-view/work-state-limits.mjs';

export { MAX_WORK_STATE_FIELDS_JSON_CHARS };

/**
 * Shape check only, so callers that need a different error per rule (the worker
 * distinguishes "empty" from "too long") can keep their own messages while the
 * value rules live in one place. z.record drops `__proto__`; every field is a
 * primitive, so this validates own entries and the schema copies with a spread.
 */
export function isWorkStateFieldValueMap(value: unknown): value is WorkStateFields {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    && Object.entries(value).every(([key, field]) => key.length > 0 && (
      field === null || typeof field === 'string' || typeof field === 'boolean'
      // An integer past 2^53 cannot cross cloud sync's canonical JSON
      // (CanonicalContent), so refuse it here instead of quarantining it later.
      || (typeof field === 'number' && Number.isFinite(field) && (!Number.isInteger(field) || Number.isSafeInteger(field)))
    ));
}

/** The full rule the worker enforces and a grouped write must apply to every entry. */
export function isWorkStateFields(value: unknown): value is WorkStateFields {
  return isWorkStateFieldValueMap(value)
    && Object.keys(value).length > 0
    && JSON.stringify(value).length <= MAX_WORK_STATE_FIELDS_JSON_CHARS;
}
