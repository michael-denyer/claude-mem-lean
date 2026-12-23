import { describe, expect, it } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ShortTime } from '../../src/ui/viewer/components/ShortTime';
import { SessionDetailPage } from '../../src/ui/viewer/components/SessionDetailPage';
import { FEED_WINDOW_THRESHOLD } from '../../src/ui/viewer/components/WindowedFeed';
import type { FeedItem } from '../../src/ui/viewer/types';

describe('a time stamp that is not a time', () => {
  it('reads "Unknown time" instead of stopping the list', () => {
    for (const epoch of [Number.NaN, Number.POSITIVE_INFINITY, 8.64e15 + 1]) {
      const html = renderToStaticMarkup(<ShortTime epoch={epoch} detail="claude · #7" />);
      expect(html).toContain('Unknown time');
      expect(html).toContain('claude · #7');
      expect(html).not.toContain('<time');
    }
    expect(renderToStaticMarkup(<ShortTime epoch={Date.UTC(2026, 10, 15, 18, 7)} />)).toContain('dateTime="2026-11-15T18:07:00.000Z"');
  });
});

describe('session pages', () => {
  it('recycle rows past 50 like the timeline, with "Find in this session" over every loaded row', () => {
    expect(FEED_WINDOW_THRESHOLD).toBe(50);
    const items: FeedItem[] = Array.from({ length: 120 }, (_, index) => ({
      itemType: 'prompt', id: index + 1, project: 'p', platform_source: 'claude', content_session_id: 's',
      prompt_number: index + 1, prompt_text: `prompt ${index + 1}`, created_at_epoch: 1_793_800_000_000 - index * 1000,
    }));
    const html = renderToStaticMarkup(<SessionDetailPage tabs={null} title="A session" session={{ platformSource: 'claude', contentSessionId: 's' }}
      items={items} isLoading={false} hasMore={false} onLoadMore={() => {}} onDeleted={() => {}} onBack={() => {}} />);
    expect(html).toContain('data-windowed="true"');
    expect(html.match(/role="listitem"/g)!.length).toBeLessThan(120);
    // The search is named "Find in this session", by its own label or an aria-label.
    expect(html).toMatch(/aria-label="Find in this session"|<span class="visually-hidden">Find in this session<\/span>/);
  });
});
