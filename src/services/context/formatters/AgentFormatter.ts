
import type {
  ContextConfig,
  Observation,
  PriorMessages,
} from '../types.js';
import { activeContextStrings } from '../context-modes.js';
import { ModeManager } from '../../domain/ModeManager.js';
import { formatObservationTokenDisplay } from '../TokenCalculator.js';
import { compactTime } from '../../../shared/timeline-formatting.js';

export function renderAgentDayHeader(day: string): string[] {
  return [
    `### ${day}`,
  ];
}


export function renderAgentTableRow(
  obs: Observation,
  timeDisplay: string
): string {
  const title = obs.title || activeContextStrings().untitled;
  const icon = ModeManager.getInstance().getTypeIcon(obs.type);
  const time = timeDisplay ? compactTime(timeDisplay) : '"';

  return `${obs.id} ${time} ${icon} ${title}`;
}

export function renderAgentFullObservation(
  obs: Observation,
  timeDisplay: string,
  detailField: string | null,
  config: ContextConfig
): string[] {
  const output: string[] = [];
  const title = obs.title || activeContextStrings().untitled;
  const icon = ModeManager.getInstance().getTypeIcon(obs.type);
  const time = timeDisplay ? compactTime(timeDisplay) : '"';
  const { readTokens, discoveryDisplay } = formatObservationTokenDisplay(obs, config);

  output.push(`**${obs.id}** ${time} ${icon} **${title}**`);
  if (detailField) {
    output.push(detailField);
  }

  const tokenParts: string[] = [];
  if (config.showReadTokens) {
    tokenParts.push(`~${readTokens}t`);
  }
  if (config.showWorkTokens) {
    tokenParts.push(discoveryDisplay);
  }
  if (tokenParts.length > 0) {
    output.push(tokenParts.join(' '));
  }
  output.push('');

  return output;
}

export function renderAgentSummaryItem(
  summary: { id: number; request: string | null },
  formattedTime: string,
): string[] {
  return [
    `S${summary.id} ${summary.request || activeContextStrings().session} (${formattedTime})`,
  ];
}

export function renderAgentSummaryField(label: string, value: string | null): string[] {
  if (!value) return [];
  return [`**${label}**: ${value}`, ''];
}

/** The prior session's last reply; it goes above the timeline, which ends the agent block. */
export function renderAgentPreviouslySection(priorMessages: PriorMessages): string[] {
  if (!priorMessages.assistantMessage) return [];

  const strings = activeContextStrings();
  return [
    `**${strings.previously}**`,
    '',
    `${strings.assistant} ${priorMessages.assistantMessage}`,
    ''
  ];
}

/** The Rules + Tools line, then each lead section (health warning, open work state), then the empty timeline. */
export function renderAgentEmptyState(header: string[], leadSections: string[] = []): string {
  return [
    ...header,
    ...leadSections.filter(Boolean).flatMap(section => [section, '']),
    activeContextStrings().empty,
  ].join('\n');
}
