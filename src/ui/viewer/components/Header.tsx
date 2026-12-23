import React from 'react';
import { LOCALES, LOCALE_NAMES, useI18n, interpolate } from '../../i18n';
import { MEMORY_PLACE } from '../../app-places';
import { THEME_LABELS } from './ThemeToggle';
import { THEME_PREFERENCES, type ThemePreference } from '../hooks/useTheme';
import { useAppearance } from '../hooks/useAppearance';
import { APPEARANCE_WORDS, PALETTE_THEMES, THEME_PRESETS, THEME_PRESET_LABELS } from '../../theme-appearance';
import { useSpinningFavicon } from '../hooks/useSpinningFavicon';
import { formatStarCount, useGitHubStars } from '../hooks/useGitHubStars';
import { formatCount } from '../utils/formatters';
import { logsHash, settingsHash } from '../utils/memory-route';
import { BrandMark } from './BrandMark';
import { MenuButton, MenuGroup, MenuItem, MenuLink, MenuRadioItem, MenuSeparator } from './MenuButton';
import {
  BookIcon, DiscordIcon, GearIcon, GlobeIcon, HelpIcon, LibraryIcon, MoreHorizontalIcon, StarIcon, TerminalIcon, XLogoIcon,
} from './icons';

/**
 * The brain mark and its name, and Memory as the page shown. It reads nothing from the viewer's state, so the page's
 * own error card can draw it too (ErrorBoundary). `more` is the "…" control at its end.
 */
export function BarFrame({ more }: { more?: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <header className="mem-bar">
      <div className="mem-bar-inner">
        <a className="mem-brand" href="/"><BrandMark /><span>claude-mem</span></a>
        <div className="mem-bar-tools">
          <a className="mem-memory-link" href="/" aria-current="page">
            <LibraryIcon size={18} />
            <span className="mem-memory-link-words">{t(MEMORY_PLACE.label)}</span>
          </a>
          {more}
        </div>
      </div>
    </header>
  );
}

interface HeaderProps {
  /** The worker is processing: the tab's icon spins. */
  isProcessing: boolean;
  themePreference: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
  /**
   * Opens one of Memory's own pages (Settings, Memory logs) by its address. App asks first, before the address moves,
   * when unsaved settings would be lost (useSettingsDraft requestLeave).
   */
  onNavigate: (hash: string) => void;
  /** "Show welcome card": the welcome panel above the timeline comes back. */
  onShowHelp?: () => void;
}

/**
 * Memory's bar (BarFrame) with its "…" menu: Settings, Memory logs, Show welcome card, Documentation and the community
 * links, the theme and the language.
 */
export function Header({
  isProcessing,
  themePreference,
  onThemeChange,
  onNavigate,
  onShowHelp,
}: HeaderProps) {
  const { t, locale, setLocale } = useI18n();
  const { appearance, update: updateAppearance } = useAppearance();
  useSpinningFavicon(isProcessing);
  // The star count is only seen inside the "…" menu, so GitHub is asked once, when the menu first opens.
  const [starsWanted, setStarsWanted] = React.useState(false);
  const github = useGitHubStars('thedotmack', 'claude-mem', starsWanted);
  const starTitle = github.stars !== null
    ? interpolate(t('Star us on GitHub ({count} stars)'), { count: formatCount(github.stars) })
    : t('Star us on GitHub');

  const more = (
    <MenuButton
      label={t('More')}
      icon={<MoreHorizontalIcon size={20} />}
      triggerClassName="header-more"
      menuClassName="header-menu"
      onOpenChange={open => { if (open) setStarsWanted(true); }}
    >
      {close => (
        <>
          <MenuItem icon={<GearIcon />} onSelect={() => { close(); onNavigate(settingsHash()); }}>{t('Settings')}</MenuItem>
          <MenuItem icon={<TerminalIcon />} onSelect={() => { close(); onNavigate(logsHash()); }}>{t('Memory logs')}</MenuItem>
          <MenuItem icon={<HelpIcon />} onSelect={() => { close(); onShowHelp?.(); }}>{t('Show welcome card')}</MenuItem>
          <MenuSeparator />
          <MenuLink href="https://docs.claude-mem.ai" icon={<BookIcon />} onSelect={() => close()}>{t('Documentation')}</MenuLink>
          <MenuLink href="https://x.com/Claude_Memory" icon={<XLogoIcon />} onSelect={() => close()}>{t('Follow us on X')}</MenuLink>
          <MenuLink href="https://discord.gg/J4wttp9vDu" icon={<DiscordIcon />} onSelect={() => close()}>{t('Join our Discord community')}</MenuLink>
          <MenuLink href={github.repoUrl} icon={<StarIcon />} title={starTitle} onSelect={() => close()}
            hint={github.stars !== null ? <span className="tabular">{formatStarCount(github.stars)}</span> : undefined}>
            {t('Star on GitHub')}
          </MenuLink>
          <MenuSeparator />
          <MenuGroup label={t('Theme')} className="menu-group--segments">
            {THEME_PREFERENCES.map(choice => (
              <MenuRadioItem key={choice} checked={themePreference === choice} className="menu-segment"
                onSelect={() => onThemeChange(choice)}>
                {t(THEME_LABELS[choice])}
              </MenuRadioItem>
            ))}
          </MenuGroup>
          <MenuGroup label={t(APPEARANCE_WORDS.palette)} className="menu-group--grid">
            {THEME_PRESETS.map(preset => (
              <MenuRadioItem key={preset} checked={appearance.preset === preset}
                onSelect={() => {
                  // A palette belongs to one theme (PALETTE_THEMES), so choosing it also chooses that theme.
                  updateAppearance({ preset });
                  const theme = PALETTE_THEMES[preset];
                  if (theme) onThemeChange(theme);
                }}>
                {t(THEME_PRESET_LABELS[preset])}
              </MenuRadioItem>
            ))}
          </MenuGroup>
          <MenuGroup label={t('Language')} icon={<GlobeIcon size={14} />} className="menu-group--grid">
            {LOCALES.map(code => (
              <MenuRadioItem key={code} checked={locale === code} lang={code} onSelect={() => setLocale(code)}>
                {LOCALE_NAMES[code]}
              </MenuRadioItem>
            ))}
          </MenuGroup>
        </>
      )}
    </MenuButton>
  );

  return <BarFrame more={more} />;
}
