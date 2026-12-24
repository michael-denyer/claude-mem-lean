// SPDX-License-Identifier: Apache-2.0

/**
 * Presets this build no longer offers, kept so that a saved id still reaches the
 * endpoint its owner chose. Without a row here the id would read as `custom`
 * with no address, and dispatch would move the work to the Anthropic plan.
 *
 * Nothing lists these: the installer, the settings screen and the docs read
 * OPENAI_COMPAT_PRESETS. Every one needs a key.
 */
export const RETIRED_OPENAI_COMPAT_PRESETS: ReadonlyArray<
  readonly [id: string, label: string, baseUrl: string, defaultModel: string]
> = [
  ['orcarouter', 'OrcaRouter (orcarouter.ai)', 'https://api.orcarouter.ai/v1', 'openai/gpt-4o-mini'],
  ['api-route', 'API Route (api-route.com)', 'https://global.api-route.com/v1', ''],
  ['modelgo', 'ModelGo (modelgo.ai)', 'https://api.modelgo.ai/v1', ''],
  ['opper', 'Opper (opper.ai)', 'https://api.opper.ai/v3/compat', 'gpt-5.4-mini'],
  ['atlascloud', 'Atlas Cloud (atlascloud.ai)', 'https://api.atlascloud.ai/v1', 'deepseek-ai/deepseek-v4-flash'],
  ['popnow', 'PopNow (popnow.ai)', 'https://api.popnow.ai/v1', 'deepseek/v4-flash/chat'],
  ['runcrate', 'Runcrate (runcrate.ai)', 'https://api.runcrate.ai/v1', 'deepseek-ai/DeepSeek-V4.1-Flash'],
  ['cheapaimodel', 'cheapaimodel (cheapaimodel.ai)', 'https://api.cheapaimodel.ai/v1', 'deepseek-v4-1-flash'],
  ['obscurify-ai', 'Obscurify.ai (obscurify.ai)', 'https://obscurify.ai/v1', 'deepseek/deepseek-v4-flash'],
  ['standardcompute', 'Standard Compute (standardcompute.com)', 'https://api.stdcmpt.com/v1', 'deepseek/deepseek-v4-flash'],
  ['uberllm', 'MartLLM (martllm.com)', 'https://api.martllm.com/v1', 'deepseek/deepseek-v4.1-flash'],
  ['hopbase', 'HopBase (hop-base.com)', 'https://api.hop-base.com/v1', 'deepseek-v4.1-flash'],
  ['trustedrouter', 'TrustedRouter (trustedrouter.com)', 'https://api.trustedrouter.com/v1', 'deepseek/deepseek-v4-flash'],
  ['atmorouter', 'AtmoRouter (atmorouter.dev)', 'https://atmorouter.dev/v1', 'zai/glm-5.3-flash'],
  ['worldrouter', 'WorldRouter (worldrouter.ai)', 'https://inference-api.worldrouter.ai/v1', 'deepseek-v4-flash'],
  ['aigrow', 'AIGROW (aigrow.gg)', 'https://aigrow.gg/v1', 'claude-haiku-5.5'],
  ['straitly', 'Straitly (straitly.ai)', 'https://api.straitly.ai/v1', 'deepseek/deepseek-v4-1-flash-1017'],
  ['teamorouter', 'TeamoRouter (teamorouter.com)', 'https://api.teamorouter.com/v1', 'glm-5.3-flash'],
  ['llmtr', 'LLMTR (llmtr.com)', 'https://llmtr.com/v1', 'qwen/qwen3.8-flash'],
  ['synap', 'Synap (synap402.com)', 'https://synap402.com/v1', 'qwen3-coder-30b'],
  ['nodecode', 'Nodecode (nodecode.ai)', 'https://api.nodecode.ai/v1', 'nodecode-cyber-v1'],
  ['ruapi', 'RuAPI (ruapi.ai)', 'https://www.ruapi.ai/v1', 'deepseek-flash'],
  ['inference', 'Inference.net (inference.net)', 'https://api.inference.net/v1', 'deepseek-v4.1-flash-1017'],
  ['atlara', 'Atlara (atlara.ai)', 'https://api.atlara.ai/v1', 'DeepSeek-V4.1-Flash'],
  ['cheaper-inference', 'Cheaper Inference', 'https://api.cheaperinference.com/v1', 'gpt-5.4-mini'],
];
