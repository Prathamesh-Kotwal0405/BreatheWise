import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_USER_PREFERENCES, PRESET_CITIES } from '../data/presets';
import { buildDemoAirQualityReading } from '../services/airQualityService';
import {
  AiServiceError,
  askBreathwiseAssistant,
  generateRuleBasedFallbackResponse,
  OPENROUTER_API_URL,
  requestOpenRouterCompletion,
} from '../services/aiService';
import {
  getSessionApiKey,
  loadUserPreferences,
  saveUserPreferences,
  setSessionApiKey,
} from '../services/storageService';
import {
  calculateImpactSummary,
  calculateSimulatorImpact,
} from '../utils/impactCalculator';

describe('AI service integration & fallback', () => {
  const sampleReading = buildDemoAirQualityReading(PRESET_CITIES[0]); // New Delhi AQI 268

  it('sends OpenRouter request with native fetch and sanitizes response text', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          model: 'openrouter/free',
          choices: [
            {
              message: {
                content:
                  '1. Situation assessment:\nAQI is 268.<script>alert(1)</script>\n\n2. Recommended actions:\n- Stay indoors.',
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const res = await requestOpenRouterCompletion(
      'Is it safe to jog outside?',
      { reading: sampleReading, preferences: DEFAULT_USER_PREFERENCES },
      { apiKey: 'test-session-key', model: 'openrouter/free' }
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0]?.[0]).toBe(OPENROUTER_API_URL);
    const init = fetchSpy.mock.calls[0]?.[1] as RequestInit;
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>).Authorization).toBe(
      'Bearer test-session-key'
    );
    expect(res.modelUsed).toBe('openrouter/free');
    expect(res.content).not.toContain('<script>');
    expect(res.content).toContain('1. Situation assessment:');
  });

  it('throws invalid_key error on HTTP 401', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: 'Unauthorized' } }), {
        status: 401,
      })
    );

    await expect(
      requestOpenRouterCompletion(
        'Help',
        { reading: sampleReading, preferences: DEFAULT_USER_PREFERENCES },
        { apiKey: 'bad-key' }
      )
    ).rejects.toMatchObject({
      name: 'AiServiceError',
      code: 'invalid_key',
    } satisfies Partial<AiServiceError>);
  });

  it('throws rate_limit error on HTTP 429', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: 'Rate limited' } }), {
        status: 429,
      })
    );

    await expect(
      requestOpenRouterCompletion(
        'Help',
        { reading: sampleReading, preferences: DEFAULT_USER_PREFERENCES },
        { apiKey: 'valid-key' }
      )
    ).rejects.toMatchObject({
      code: 'rate_limit',
    });
  });

  it('throws timeout error when request aborts', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(
      new DOMException('The operation was aborted', 'AbortError')
    );

    await expect(
      requestOpenRouterCompletion(
        'Help',
        { reading: sampleReading, preferences: DEFAULT_USER_PREFERENCES },
        { apiKey: 'valid-key', timeoutMs: 100 }
      )
    ).rejects.toMatchObject({
      code: 'timeout',
    });
  });

  it('falls back cleanly to deterministic 5-section response when no API key is configured', async () => {
    const result = await askBreathwiseAssistant('Is it safe to go for a morning walk?', {
      reading: sampleReading,
      preferences: DEFAULT_USER_PREFERENCES,
    });

    expect(result.source).toBe('fallback');
    expect(result.warningMessage).toBeDefined();
    expect(result.content).toContain('1. Situation assessment:');
    expect(result.content).toContain('2. Recommended actions:');
    expect(result.content).toContain('5. Important precautions:');
    expect(result.content.toLowerCase()).toContain('skip outdoor jogging');
  });

  it('generates context-aware fallback for window questions during high pollution', () => {
    const fallback = generateRuleBasedFallbackResponse('Is opening windows safe today?', {
      reading: sampleReading,
      preferences: DEFAULT_USER_PREFERENCES,
    });
    expect(fallback.toLowerCase()).toContain('keep windows closed');
  });
});

describe('Impact calculator & browser storage persistence', () => {
  it('calculates simulator CO2 and fuel savings transparently', () => {
    const res = calculateSimulatorImpact('car_to_transit', 4);
    expect(res.weeklyCo2Kg).toBe(5.6);
    expect(res.weeklyFuelLiters).toBe(3);
    expect(res.annualCo2Kg).toBe(291.2);
  });

  it('aggregates impact logs accurately', () => {
    const today = new Date().toISOString().slice(0, 10);
    const summary = calculateImpactSummary([
      {
        id: '1',
        date: today,
        label: 'Metro commute',
        category: 'transport',
        co2AvoidedKg: 1.4,
        fuelSavedLiters: 0.75,
      },
      {
        id: '2',
        date: today,
        label: 'Power savings',
        category: 'energy',
        co2AvoidedKg: 2.13,
        fuelSavedLiters: 0,
      },
    ]);

    expect(summary.totalCo2AvoidedKg).toBe(3.53);
    expect(summary.totalFuelSavedLiters).toBe(0.75);
    expect(summary.totalActionsCompleted).toBe(2);
    expect(summary.alternativeTransportActions).toBe(1);
  });

  it('persists preferences to localStorage and handles corrupted JSON gracefully', () => {
    const custom = { ...DEFAULT_USER_PREFERENCES, familySize: 6, hasElderly: true };
    saveUserPreferences(custom);
    expect(loadUserPreferences().familySize).toBe(6);
    expect(loadUserPreferences().hasElderly).toBe(true);

    window.localStorage.setItem('breathwise:preferences:v1', '{corrupted-json');
    expect(loadUserPreferences().familySize).toBe(DEFAULT_USER_PREFERENCES.familySize);
  });

  it('stores OpenRouter API key in sessionStorage only and never in localStorage', () => {
    setSessionApiKey('sk-or-test-key');
    expect(getSessionApiKey()).toBe('sk-or-test-key');
    expect(window.localStorage.length).toBe(0);
  });
});
