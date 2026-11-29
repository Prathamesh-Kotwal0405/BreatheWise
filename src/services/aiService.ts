import type {
  AirQualityReading,
  ChatMessage,
  UserPreferences,
} from '../types';
import { formatUpdatedTimestamp, isHighPollution, isSevereOrVeryPoor } from '../utils/aqiUtils';
import { getAqiRecommendations } from '../utils/recommendationEngine';
import {
  DEFAULT_OPENROUTER_MODEL,
  getConfiguredModel,
  getSessionApiKey,
} from './storageService';

export const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const AI_REQUEST_TIMEOUT_MS = 20000;

export const BREATHWISE_SYSTEM_PROMPT = `You are Breathwise AI, an intelligent clean-air and sustainable living assistant.

Your purpose is to help families and communities navigate urban air pollution and winter smog.

Provide practical, accurate, affordable, and personalized recommendations.

Always consider the provided AQI data, location, and family preferences.

Never invent air-quality measurements, weather conditions, or official advisories.

Distinguish verified data from estimates and general advice.

For severe pollution, prioritize reducing exposure and following official local health guidance.

Never provide unsupported medical diagnoses or guarantees.

Explain why every recommendation matters.

Prefer practical and affordable solutions suitable for everyday Indian households.

Use clear language and actionable steps.

For each response, provide:
1. Situation assessment.
2. Recommended actions.
3. Why these actions matter.
4. Expected benefits.
5. Important precautions.`;

export type AiErrorCode =
  | 'missing_key'
  | 'invalid_key'
  | 'rate_limit'
  | 'model_unavailable'
  | 'timeout'
  | 'network_error'
  | 'invalid_response';

export class AiServiceError extends Error {
  readonly code: AiErrorCode;

  constructor(code: AiErrorCode, message: string) {
    super(message);
    this.name = 'AiServiceError';
    this.code = code;
  }
}

export interface AssistantContextPayload {
  reading: AirQualityReading;
  preferences: UserPreferences;
  history?: ChatMessage[];
}

export interface AiCompletionResult {
  content: string;
  source: 'ai' | 'fallback';
  modelUsed: string;
  warningMessage?: string;
}

/**
 * Strips potentially unsafe HTML tags and normalizes plain text output
 * before rendering in React.
 */
export function sanitizePlainText(input: string): string {
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

export function buildContextMessage(context: AssistantContextPayload): string {
  const { reading, preferences } = context;
  const recommendations = getAqiRecommendations(reading.aqi, preferences);
  const sensitiveFlags: string[] = [];
  if (preferences.hasChildren) sensitiveFlags.push('children');
  if (preferences.hasElderly) sensitiveFlags.push('elderly members');
  if (preferences.hasRespiratorySensitivity) {
    sensitiveFlags.push('respiratory/asthma sensitivity');
  }

  return [
    'CURRENT HOUSEHOLD & AIR QUALITY CONTEXT (use these exact figures; do not invent new measurements):',
    `- Location: ${reading.location.name}${reading.location.region ? `, ${reading.location.region}` : ''}`,
    `- Current AQI: ${reading.aqi} (${reading.category})`,
    `- PM2.5: ${reading.pm25} µg/m³ | PM10: ${reading.pm10} µg/m³`,
    `- Temperature / Humidity: ${
      reading.temperatureC !== null ? `${reading.temperatureC}°C` : 'Unavailable'
    } / ${reading.humidityPercent !== null ? `${reading.humidityPercent}%` : 'Unavailable'}`,
    `- Data source & timestamp: ${reading.source.toUpperCase()} (${reading.providerName}) updated ${formatUpdatedTimestamp(
      reading.updatedAt
    )}`,
    `- Household size: ${preferences.familySize} | Sensitive groups: ${
      sensitiveFlags.length > 0 ? sensitiveFlags.join(', ') : 'none specified'
    }`,
    `- Work routine: ${preferences.workRoutine} | Commute: ${preferences.commuteMethod} | Outdoor frequency: ${preferences.outdoorFrequency}`,
    `- App guidance summary: ${recommendations.headline} | Window rule: ${recommendations.windowGuidance} | Exercise rule: ${recommendations.outdoorExerciseGuidance}`,
  ].join('\n');
}

interface OpenRouterResponsePayload {
  model?: string;
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
    code?: number;
  };
}

export async function requestOpenRouterCompletion(
  userQuestion: string,
  context: AssistantContextPayload,
  options?: { apiKey?: string; model?: string; timeoutMs?: number }
): Promise<{ content: string; modelUsed: string }> {
  const cleanQuestion = sanitizePlainText(userQuestion).slice(0, 1200);
  if (!cleanQuestion) {
    throw new AiServiceError('invalid_response', 'Please enter a valid question.');
  }

  const apiKey = (options?.apiKey ?? getSessionApiKey()).trim();
  if (!apiKey) {
    throw new AiServiceError(
      'missing_key',
      'No OpenRouter API key is configured for this session.'
    );
  }

  const model = (options?.model ?? getConfiguredModel() ?? DEFAULT_OPENROUTER_MODEL).trim();
  const timeoutMs = options?.timeoutMs ?? AI_REQUEST_TIMEOUT_MS;
  const controller = new AbortController();
  const timerId = window.setTimeout(() => controller.abort(), timeoutMs);

  const recentHistory = (context.history ?? []).slice(-6).map((msg) => ({
    role: msg.role,
    content: sanitizePlainText(msg.content).slice(0, 1500),
  }));

  const siteUrl =
    (typeof import.meta.env?.VITE_OPENROUTER_SITE_URL === 'string' &&
      import.meta.env.VITE_OPENROUTER_SITE_URL) ||
    window.location.origin;

  const appName =
    (typeof import.meta.env?.VITE_OPENROUTER_APP_NAME === 'string' &&
      import.meta.env.VITE_OPENROUTER_APP_NAME) ||
    'Breathwise';

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': siteUrl,
        'X-Title': appName,
      },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 750,
        messages: [
          {
            role: 'system',
            content: `${BREATHWISE_SYSTEM_PROMPT}\n\n${buildContextMessage(context)}`,
          },
          ...recentHistory,
          {
            role: 'user',
            content: cleanQuestion,
          },
        ],
      }),
    });

    if (response.status === 401 || response.status === 403) {
      throw new AiServiceError(
        'invalid_key',
        'OpenRouter rejected the API key. Check that your session key is valid and active.'
      );
    }

    if (response.status === 429) {
      throw new AiServiceError(
        'rate_limit',
        'OpenRouter rate limit reached for free models. Please wait a moment and try again.'
      );
    }

    if (response.status === 404 || response.status === 503 || response.status === 502) {
      throw new AiServiceError(
        'model_unavailable',
        `The selected OpenRouter model (${model}) is temporarily unavailable.`
      );
    }

    if (!response.ok) {
      throw new AiServiceError(
        'network_error',
        `OpenRouter returned HTTP ${response.status}. Switching to local rule-based guidance.`
      );
    }

    const data = (await response.json()) as OpenRouterResponsePayload;
    const rawContent = data.choices?.[0]?.message?.content;

    if (!rawContent || typeof rawContent !== 'string') {
      throw new AiServiceError(
        'invalid_response',
        'OpenRouter returned an empty response.'
      );
    }

    return {
      content: sanitizePlainText(rawContent),
      modelUsed: data.model || model,
    };
  } catch (err) {
    if (err instanceof AiServiceError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new AiServiceError(
        'timeout',
        'The OpenRouter request timed out. Switching to Breathwise local guidance.'
      );
    }
    throw new AiServiceError(
      'network_error',
      'Unable to reach OpenRouter right now. Check your network connection or use local fallback guidance.'
    );
  } finally {
    window.clearTimeout(timerId);
  }
}

/**
 * Deterministic rule-based local fallback when OpenRouter is unconfigured or unavailable.
 * Follows the exact 5-section structure and never recommends unsafe outdoor exposure
 * during high pollution.
 */
export function generateRuleBasedFallbackResponse(
  question: string,
  context: AssistantContextPayload
): string {
  const { reading, preferences } = context;
  const recommendations = getAqiRecommendations(reading.aqi, preferences);
  const q = question.toLowerCase();
  const highPollution = isHighPollution(reading.category);
  const severe = isSevereOrVeryPoor(reading.category);

  const locationLabel = `${reading.location.name}${
    reading.location.region ? ` (${reading.location.region})` : ''
  }`;
  const dataTag = `${reading.source.toUpperCase()} data updated ${formatUpdatedTimestamp(
    reading.updatedAt
  )}`;

  let topicActions: string[] = [...recommendations.recommendedActions];
  let topicReason =
    'Fine particles (PM2.5) stay suspended in cool winter air and penetrate deep into lungs, increasing airway inflammation.';
  let topicBenefit =
    'Reduces daily household particulate exposure while avoiding unnecessary emissions.';

  if (q.includes('walk') || q.includes('jog') || q.includes('run') || q.includes('outdoor')) {
    topicActions = highPollution
      ? [
          'Skip outdoor jogging or brisk morning walks today; choose 20–30 minutes of indoor yoga, stretching, or bodyweight movement.',
          'If you must step out for essential errands, wear a well-fitted N95/FFP2 mask and avoid busy main roads.',
          'Wait until hourly AQI drops to Satisfactory/Good before resuming outdoor workouts.',
        ]
      : [
          'Enjoy an outdoor walk in a tree-lined park away from main-road diesel exhaust.',
          'Check hourly AQI trends before heading out in case evening inversion increases haze.',
        ];
    topicReason = highPollution
      ? 'Vigorous outdoor breathing multiplies the volume of PM2.5 and NO2 inhaled per minute.'
      : 'Light-to-moderate exercise in cleaner air supports respiratory fitness without heavy pollutant intake.';
    topicBenefit = highPollution
      ? 'Protects lung function and prevents post-walk throat irritation or wheezing.'
      : 'Maintains physical fitness safely with minimal particulate exposure.';
  } else if (q.includes('window') || q.includes('ventilat') || q.includes('indoor') || q.includes('purifier')) {
    topicActions = [
      recommendations.windowGuidance,
      'Use damp mopping instead of dry broom sweeping (jhadu) so settled dust does not become airborne.',
      'Turn on your kitchen chimney or exhaust fan before lighting the stove and keep it running 10 minutes after cooking.',
      'Avoid burning incense (agarbatti), mosquito coils, or tobacco indoors; prioritize any HEPA purifier in the main bedroom overnight.',
    ];
    topicReason =
      'Outdoor PM2.5 rapidly enters open windows during smog, while cooking smoke and dry sweeping trap fine particles inside closed rooms.';
    topicBenefit =
      'Cuts indoor particulate concentration substantially using zero-cost or low-cost household habits.';
  } else if (q.includes('child') || q.includes('elder') || q.includes('family') || q.includes('300')) {
    topicActions = [
      severe
        ? 'Keep children and elders indoors today; cancel outdoor sports and follow official school/municipal advisories.'
        : recommendations.recommendedActions[0],
      'Create one cleaner-air room with closed doors/windows, wet-mopped floors, and sealed door gaps using a rolled cotton towel.',
      'Keep prescribed inhalers or medications handy and watch for coughing, wheezing, or unusual fatigue.',
    ];
    topicReason =
      'Children breathe faster per kilogram of body weight and elders often have higher cardiovascular sensitivity to PM2.5.';
    topicBenefit =
      'Significantly lowers respiratory strain for vulnerable household members during winter smog episodes.';
  } else if (q.includes('carbon') || q.includes('footprint') || q.includes('routine') || q.includes('emission')) {
    topicActions = [
      'Replace short solo car or two-wheeler trips with metro, bus, carpooling, or batched neighborhood errands.',
      'Set AC/heating mindfully, switch off standby plugs, and run water heaters on timers.',
      'Segregate wet kitchen waste for composting and never burn dry leaves or household trash.',
    ];
    topicReason =
      'Tailpipe exhaust, thermal power demand, and open waste burning directly drive both carbon emissions and local particulate smoke.';
    topicBenefit =
      'Saves household fuel and electricity costs while building sustainable community habits.';
  }

  return [
    `1. Situation assessment:\nIn ${locationLabel}, current AQI is ${reading.aqi} (${reading.category}) with PM2.5 at ${reading.pm25} µg/m³ and PM10 at ${reading.pm10} µg/m³ (${dataTag}). ${recommendations.summary}`,
    `2. Recommended actions:\n${topicActions.map((a) => `- ${a}`).join('\n')}`,
    `3. Why these actions matter:\n${topicReason}`,
    `4. Expected benefits:\n${topicBenefit}`,
    `5. Important precautions:\n${recommendations.sensitiveGroupNotice} ${recommendations.precautions.join(
      ' '
    )} Note: This guidance was generated by Breathwise's deterministic rule-based fallback engine (general advice, not a medical diagnosis).`,
  ].join('\n\n');
}

export async function askBreathwiseAssistant(
  question: string,
  context: AssistantContextPayload,
  options?: { apiKey?: string; model?: string; timeoutMs?: number }
): Promise<AiCompletionResult> {
  try {
    const result = await requestOpenRouterCompletion(question, context, options);
    return {
      content: result.content,
      source: 'ai',
      modelUsed: result.modelUsed,
    };
  } catch (err) {
    const warningMessage =
      err instanceof AiServiceError
        ? err.message
        : 'AI service unavailable. Showing local rule-based guidance.';
    const fallbackContent = generateRuleBasedFallbackResponse(question, context);
    return {
      content: fallbackContent,
      source: 'fallback',
      modelUsed: 'Breathwise Rule-Based Engine',
      warningMessage,
    };
  }
}
