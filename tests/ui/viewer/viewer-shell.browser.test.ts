import { expect, it } from 'bun:test';
import { type ViewerSyncStatus } from '../../../src/shared/viewer-sync-status';
import { FIND_WORK_PLACE, MEMORY_PLACE, MY_WORK_PLACES } from '../../../src/ui/app-places';
import { THEME_LABELS } from '../../../src/ui/viewer/components/ThemeToggle';
import { THEME_PREFERENCES, type ThemePreference } from '../../../src/ui/viewer/hooks/useTheme';
import {
  chromeExecutablePath, compileBrowserFixture, connectToPage, failOnCiWithoutChrome, htmlResponse, launchChrome,
  readViewerTemplateHtml, scriptResponse, UNTHROTTLED_TIMER_FLAGS, withTimeout, type DevToolsPage,
} from '../../helpers/chrome-devtools';

const FOLLOWS_SYSTEM: ThemePreference = 'system';

failOnCiWithoutChrome('CI requires Chrome for Memory\'s bar, its menu and its touch sizes.');

/**
 * Memory's bar: the brain mark and its name, Memory as the page shown, and "…". Its "…" menu holds Settings, Memory
 * logs, Show welcome card, Documentation, the theme and the language. The lean fork draws no My Work place, at /viewer
 * or in the server runtime's bar at /.
 */
const bundle = () => compileBrowserFixture(`
  import React from 'react';
  import { createRoot } from 'react-dom/client';
  import { App } from './src/ui/viewer/App';
  import { ErrorBoundary } from './src/ui/viewer/components/ErrorBoundary';
  import { setStoredWelcomeDismissed } from './src/ui/viewer/components/WelcomeCard';
  setStoredWelcomeDismissed(true);
  createRoot(document.getElementById('root')).render(<ErrorBoundary withHeader><App /></ErrorBoundary>);
  fetch('/ready');
`);

function serve(script: string, sync?: ViewerSyncStatus) {
  let markReady!: () => void;
  const ready = new Promise<void>(resolve => { markReady = resolve; });
  const base = Date.UTC(2026, 10, 15, 20, 0, 0);
  const server = Bun.serve({ hostname: '127.0.0.1', port: 0, idleTimeout: 0, fetch(request) {
    const url = new URL(request.url);
    // The worker serves Memory at /viewer (and My Work at /); the server runtime serves Memory at /.
    if (url.pathname === '/' || url.pathname === MEMORY_PLACE.address) return htmlResponse(readViewerTemplateHtml());
    if (url.pathname === '/viewer-bundle.js') return scriptResponse(script);
    if (url.pathname === '/ready') { markReady(); return new Response('ready'); }
    if (url.pathname === '/stream') return new Response(new ReadableStream({ start(controller) {
      controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'initial_load', projects: ['project-001'], sync })}\n\n`));
    } }), { headers: { 'Content-Type': 'text/event-stream' } });
    if (url.pathname === '/api/settings') return Response.json({ CLAUDE_MEM_PRO_PLAN: 'none' });
    const common = (id: number) => ({ id, project: 'project-001', platform_source: 'claude', content_session_id: 'session', memory_session_id: 'memory',
      created_at_epoch: base - id * 60_000, created_at: new Date(base - id * 60_000).toISOString() });
    if (url.pathname === '/api/observations') return Response.json({ items: Array.from({ length: 6 }, (_, i) => ({ ...common(i + 1), type: 'discovery',
      title: `Observation ${i + 1}`, subtitle: 'One line under the title', narrative: 'The narrative', text: null, facts: '["One fact"]',
      concepts: '[]', files_read: '[]', files_modified: '[]', prompt_number: 1 })), hasMore: false });
    if (url.pathname === '/api/summaries' || url.pathname === '/api/prompts') return Response.json({ items: [], hasMore: false });
    return Response.json({});
  } });
  return { server, ready };
}

async function openMemory(path: string, width: number, height: number, profile: string, sync?: ViewerSyncStatus) {
  const { server, ready } = serve(bundle(), sync);
  const url = new URL(path, server.url).href;
  const chrome = launchChrome(url, { remoteDebugging: true, profilePrefix: profile, extraFlags: [...UNTHROTTLED_TIMER_FLAGS, `--window-size=${width},${height}`] });
  await withTimeout(ready, 30_000, 'Memory did not become ready');
  const page = await connectToPage(chrome, url);
  await page.evaluate(`new Promise(resolve => { const check = () => document.querySelector('.mem-bar') && document.querySelector('.mem-toolbar') ? resolve(true) : setTimeout(check, 30); check(); })`);
  await page.settle();
  return { server, chrome, page };
}

async function key(page: DevToolsPage, keyName: string, code = keyName, keyCode = 0, modifiers = 0) {
  await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: keyName, code, windowsVirtualKeyCode: keyCode, modifiers });
  await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: keyName, code, windowsVirtualKeyCode: keyCode, modifiers });
  await page.settle();
}

/** Enter as a keyboard sends it, with its "\r" character, which is what presses a focused button. */
async function enter(page: DevToolsPage) {
  await page.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' });
  await page.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await page.settle();
}

const BAR_FACTS = `(() => {
  const visible = element => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden';
  const bar = document.querySelector('.mem-bar');
  const tall = selector => [...document.querySelectorAll(selector)].filter(visible).map(element => Math.round(element.getBoundingClientRect().height));
  return {
    brand: { href: bar.querySelector('.mem-brand').getAttribute('href'), words: bar.querySelector('.mem-brand').textContent },
    places: [...bar.querySelectorAll('.mem-places a')].filter(visible).map(link => ({ words: link.textContent, href: link.getAttribute('href'), current: link.getAttribute('aria-current') })),
    findWork: bar.querySelector('.mem-findwork') && visible(bar.querySelector('.mem-findwork')) ? bar.querySelector('.mem-findwork').getAttribute('href') : null,
    memory: [...bar.querySelectorAll('.mem-memory-link')].filter(visible).map(link => ({ href: link.getAttribute('href'), current: link.getAttribute('aria-current'), name: link.textContent })),
    bottom: [...document.querySelectorAll('.mem-bottom-bar a')].filter(visible).map(link => ({ words: link.textContent, href: link.getAttribute('href') })),
    barHeight: Math.round(bar.getBoundingClientRect().height),
    shortControls: tall('.mem-bar a, .mem-bar button, .mem-bottom-bar a').filter(height => height < 44),
    scrollsSideways: document.documentElement.scrollWidth > window.innerWidth,
  };
})()`;

(chromeExecutablePath ? it : it.skip)('Memory at /viewer draws its bar with Memory marked and no My Work place, and its "…" menu leads to settings, logs and the welcome card', async () => {
  let opened: Awaited<ReturnType<typeof openMemory>> | undefined;
  try {
    opened = await openMemory(MEMORY_PLACE.address, 1440, 900, 'claude-mem-viewer-shell-');
    const { page } = opened;
    const facts = await page.evaluate(BAR_FACTS);
    expect(facts.brand).toEqual({ href: '/', words: 'claude-mem' });
    expect(facts.places).toEqual([]);
    expect(facts.findWork).toBeNull();
    expect(facts.memory).toEqual([{ href: '/', current: 'page', name: MEMORY_PLACE.label }]);
    expect(facts.bottom).toEqual([]);
    expect(facts.barHeight).toBe(72);
    expect(facts.shortControls).toEqual([]);
    expect(facts.scrollsSideways).toBe(false);
    // One row: every control's middle sits in the bar's middle band.
    expect(await page.evaluate(`(() => { const bar = document.querySelector('.mem-bar').getBoundingClientRect();
      return [...document.querySelectorAll('.mem-bar a, .mem-bar button')].filter(e => e.getClientRects().length)
        .every(e => { const r = e.getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - (bar.top + bar.bottom) / 2) < 6; }); })()`)).toBe(true);
    // No sync state or queue count in the bar.
    expect(await page.evaluate(`!!document.querySelector('.header-sync, .queue-bubble, .header-sync-phone-dot')`)).toBe(false);

    // The star count sits inside the closed menu, so GitHub is not asked for it while the page loads.
    expect(await page.evaluate(`performance.getEntriesByType('resource').some(entry => entry.name.includes('api.github.com'))`)).toBe(false);

    // The "…" menu: menu role, opened from the keyboard, Settings first, Arrow/Home/End movement, Escape back to "…".
    await page.evaluate(`document.querySelector('.mem-bar .header-more').focus()`);
    await key(page, 'ArrowDown', 'ArrowDown', 40);
    const menu = await page.evaluate(`({ role: document.querySelector('.header-menu [role="menu"]')?.getAttribute('role'),
      expanded: document.querySelector('.header-more').getAttribute('aria-expanded'), focused: document.activeElement.textContent,
      items: [...document.querySelectorAll('.header-menu [role="menuitem"]')].filter(e => e.getClientRects().length).map(e => e.textContent) })`);
    expect(menu.role).toBe('menu');
    expect(menu.expanded).toBe('true');
    expect(menu.focused).toBe('Settings');
    expect(menu.items.slice(0, 4)).toEqual(['Settings', 'Memory logs', 'Show welcome card', 'Documentation']);
    expect(menu.items).toContain('Documentation');
    expect(await page.evaluate(`[...document.querySelectorAll('.header-menu [role="menuitemradio"]')].map(item => item.getAttribute('aria-checked') + ':' + item.textContent).slice(0, ${THEME_PREFERENCES.length})`))
      // Nothing saved, so the choice that follows the system is the checked one.
      .toEqual(THEME_PREFERENCES.map(choice => `${choice === FOLLOWS_SYSTEM}:${THEME_LABELS[choice]}`));
    await key(page, 'ArrowDown', 'ArrowDown', 40);
    expect(await page.evaluate(`document.activeElement.textContent`)).toBe('Memory logs');
    await key(page, 'Home', 'Home', 36);
    expect(await page.evaluate(`document.activeElement.textContent`)).toBe('Settings');
    await key(page, 'Escape', 'Escape', 27);
    expect(await page.evaluate(`({ expanded: document.querySelector('.header-more').getAttribute('aria-expanded'), back: document.activeElement === document.querySelector('.header-more') })`))
      .toEqual({ expanded: 'false', back: true });

    // Settings and Memory logs are Memory's own pages, each at its own address.
    await key(page, 'ArrowDown', 'ArrowDown', 40);
    await enter(page);
    expect(await page.evaluate(`location.hash`)).toBe('#/settings');
    await page.evaluate(`document.querySelector('.mem-bar .header-more').focus()`);
    await key(page, 'ArrowDown', 'ArrowDown', 40);
    await key(page, 'ArrowDown', 'ArrowDown', 40);
    await enter(page);
    expect(await page.evaluate(`location.hash`)).toBe('#/logs');
    // Show welcome card brings the welcome back on the timeline (its saved flag cleared) from any page.
    await page.evaluate(`document.querySelector('.mem-bar .header-more').focus()`);
    await key(page, 'ArrowDown', 'ArrowDown', 40);
    await key(page, 'ArrowDown', 'ArrowDown', 40);
    await key(page, 'ArrowDown', 'ArrowDown', 40);
    expect(await page.evaluate(`document.activeElement.textContent`)).toBe('Show welcome card');
    await enter(page);
    expect(await page.evaluate(`({ hash: location.hash, flag: localStorage.getItem('claude-mem-welcome-dismissed-v3') })`)).toEqual({ hash: '#/', flag: null });

  } finally { opened?.page.close(); await opened?.chrome.close(); opened?.server.stop(true); }
}, 90_000);

(chromeExecutablePath ? it : it.skip)('the server runtime serves Memory alone at /, so its bar is the mark and Memory, with no My Work place', async () => {
  let opened: Awaited<ReturnType<typeof openMemory>> | undefined;
  try {
    opened = await openMemory('/', 1440, 900, 'claude-mem-viewer-runtime-');
    const { page } = opened;
    for (const [width, height, mobile] of [[1440, 900, false], [390, 844, true]] as const) {
      await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
      await page.settle();
      const facts = await page.evaluate(BAR_FACTS);
      expect(facts.places).toEqual([]);
      expect(facts.bottom).toEqual([]);
      expect(facts.findWork).toBeNull();
      expect(facts.brand.words).toBe('claude-mem');
      expect(await page.evaluate(`[...document.querySelectorAll('a')].filter(link => link.getClientRects().length)
        .map(link => link.getAttribute('href')).filter(href => ${JSON.stringify(MY_WORK_PLACES.map(place => place.address).filter(address => address !== '/'))}.includes(href) || href === ${JSON.stringify(FIND_WORK_PLACE.address)})`)).toEqual([]);
      expect(facts.scrollsSideways).toBe(false);
      expect(facts.shortControls).toEqual([]);
    }
    // Memory itself (here, /) stays one press away, marked as the page shown, on a desktop.
    await page.send('Emulation.clearDeviceMetricsOverride');
    await page.settle();
    expect((await page.evaluate(BAR_FACTS)).memory).toEqual([{ href: '/', current: 'page', name: MEMORY_PLACE.label }]);
  } finally { opened?.page.close(); await opened?.chrome.close(); opened?.server.stop(true); }
}, 60_000);
