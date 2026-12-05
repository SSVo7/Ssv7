// Model adapters. Only the Anthropic adapters are implemented.
// provider/anthropic-low-cost  -> LOW_MODEL  (default claude-haiku-5-5)
// provider/anthropic-high      -> HIGH_MODEL (default claude-sonnet-5-5)
// provider/local               -> handled before the Worker is called (router.js localRules)
// provider/openai-low-cost     -> not implemented; add an adapter with the same return shape.

const SYSTEM = [
  'You are SS.707 CORTEX, a concise assistant for project and operations work.',
  'Answer in the language of the request; default to Arabic.',
  'This is a demo with synthetic data. Never ask for or repeat personal, patient, employee or medical identifiers.',
  'Do not give medical diagnoses or legal rulings; say when a licensed professional or regulator must decide.',
].join(' ');

export function pickModel(env, tier) {
  return tier === 'high' ? env.HIGH_MODEL || 'claude-sonnet-5-5' : env.LOW_MODEL || 'claude-haiku-5-5';
}

// Returns { refused, model, text, usage: { input_tokens, output_tokens }, truncated }.
export async function callClaude({ env, tier, text }) {
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  const model = pickModel(env, tier);

  const params = {
    model,
    max_tokens: tier === 'high' ? 16000 : 2000, // low tier: short answers, capped cost
    system: SYSTEM,
    output_config: { effort: tier === 'high' ? 'medium' : 'low' },
    messages: [{ role: 'user', content: text }],
  };

  // Sonnet 5.5: server-side refusal fallback, routed by category. Haiku 5.5 has no server-side fallback.
  const response = model === 'claude-sonnet-5-5'
    ? await client.beta.messages.create({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
    : await client.messages.create(params);

  const usage = { input_tokens: response.usage.input_tokens, output_tokens: response.usage.output_tokens };
  if (response.stop_reason === 'refusal') return { refused: true, model: response.model, text: '', usage };

  const out = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
  return { refused: false, model: response.model, text: out, usage, truncated: response.stop_reason === 'max_tokens' };
}
