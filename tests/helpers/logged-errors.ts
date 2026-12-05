import { spyOn } from 'bun:test';
import { logger } from '../../src/utils/logger.js';

/**
 * Collects every Error passed to `logger.error` as its data argument: what a
 * route or service reports as a fault rather than logs as routine. Logging
 * still runs. Call `restore()` when done.
 */
export function captureLoggedErrors(): { errors: Error[]; restore: () => void } {
  const errors: Error[] = [];
  const original = logger.error.bind(logger);
  const spy = spyOn(logger, 'error').mockImplementation((component, message, context, data) => {
    if (data instanceof Error) errors.push(data);
    original(component, message, context, data);
  });
  return { errors, restore: () => spy.mockRestore() };
}
