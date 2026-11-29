import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

function mockOpenMeteoResponses(aqi = 185, pm25 = 92, pm10 = 148) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.includes('air-quality-api.open-meteo.com')) {
      return new Response(
        JSON.stringify({
          current: { pm2_5: pm25, pm10, us_aqi: aqi },
          hourly: {
            time: ['2026-11-29T06:00', '2026-11-29T08:00', '2026-11-29T10:00'],
            pm2_5: [pm25, pm25 - 10, pm25 - 20],
            pm10: [pm10, pm10 - 15, pm10 - 25],
            us_aqi: [aqi, aqi - 15, aqi - 25],
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    if (url.includes('api.open-meteo.com')) {
      return new Response(
        JSON.stringify({
          current: { temperature_2m: 18.5, relative_humidity_2m: 62 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return new Response(JSON.stringify({}), { status: 404 });
  });
}

describe('Breathwise Application Integration & Accessibility', () => {
  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  it('renders Dashboard with AQI, PM2.5, PM10, weather, onboarding banner, and skip link', async () => {
    mockOpenMeteoResponses(185, 92, 148);
    render(<App />);

    expect(screen.getByText('Skip to main content')).toBeInTheDocument();
    expect(
      await screen.findByText(/Personalize Breathwise for your family in 30 seconds/i)
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId('current-aqi-value')).toHaveTextContent('185');
    });

    expect(screen.getAllByText(/Poor/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/92/)).toBeInTheDocument();
    expect(screen.getByText(/148/)).toBeInTheDocument();
    expect(screen.getByText(/18.5°C/)).toBeInTheDocument();
    expect(screen.getByText(/62%/)).toBeInTheDocument();
    expect(screen.getByText('Forecast Model')).toBeInTheDocument();
  });

  it('navigates across pages and updates Daily Planner completion percentage', async () => {
    mockOpenMeteoResponses(240, 140, 210);
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('link', { name: 'Daily Planner' }));

    const pctNode = await screen.findByTestId('planner-completion-pct');
    expect(pctNode).toHaveTextContent('0%');

    const toggleButtons = screen.getAllByRole('button', {
      name: /Mark .* as completed/i,
    });
    expect(toggleButtons.length).toBe(9);
    await user.click(toggleButtons[0]);

    expect(screen.getByTestId('planner-completion-pct')).toHaveTextContent('11%');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '11');
  });

  it('validates onboarding form and persists family preferences', async () => {
    mockOpenMeteoResponses(120, 50, 95);
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: /Set Family Profile/i }));

    const familySizeInput = screen.getByLabelText('Household Size');
    await user.clear(familySizeInput);
    await user.type(familySizeInput, '25');
    await user.click(screen.getByRole('button', { name: 'Save Preferences' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a valid household size between 1 and 20.'
    );

    await user.clear(familySizeInput);
    await user.type(familySizeInput, '5');
    await user.click(screen.getByRole('button', { name: 'Save Preferences' }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(screen.getByText(/Family of 5/)).toBeInTheDocument();
  });

  it('interacts with AI Assistant fallback, Impact Simulator, and quick-action validation', async () => {
    mockOpenMeteoResponses(310, 210, 290);
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('link', { name: 'AI Assistant' }));
    await user.click(
      await screen.findByRole('button', { name: 'Is it safe to go for a morning walk?' })
    );

    await waitFor(() => {
      expect(screen.getByText('Rule-Based Fallback')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('link', { name: 'Impact Tracker' }));
    expect(await screen.findByTestId('sim-weekly-co2')).toHaveTextContent('4.2 kg');

    await user.click(
      screen.getByRole('button', { name: /Adopt reusable shopping bags/i })
    );
    expect(screen.getByTestId('sim-weekly-co2')).toHaveTextContent('0.48 kg');

    // Quick action form validation & successful logging
    await user.click(screen.getByRole('button', { name: /Log Action/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a short description of the sustainable action.'
    );

    await user.type(
      screen.getByPlaceholderText(/Took metro instead of car/i),
      'Shared EV cab'
    );
    await user.click(screen.getByRole('button', { name: /Log Action/i }));
    expect(await screen.findByText(/Logged "Shared EV cab"/i)).toBeInTheDocument();
  });

  it('filters Indoor Air Quality & Sustainable Choices, and manages Settings & Developer setup', async () => {
    mockOpenMeteoResponses(220, 120, 190);
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('link', { name: 'Indoor Air Quality' }));
    expect(
      await screen.findByText(/Keep Windows Closed — High Outdoor Pollution/i)
    ).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Cooking Smoke' }));
    expect(screen.getByText(/Cooking Smoke & Tadka Exhaust Control/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Smart Timed Ventilation & Draft Sealing/i)
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Sustainable Choices' }));
    expect(
      await screen.findByText('Sustainable Everyday Alternatives')
    ).toBeInTheDocument();
    const adoptButtons = screen.getAllByRole('button', { name: 'Mark as Adopted' });
    await user.click(adoptButtons[0]);
    expect(screen.getByTestId('adopted-co2-potential')).not.toHaveTextContent('~0 kg');

    await user.click(screen.getByRole('link', { name: 'Settings' }));
    expect(
      await screen.findByText('Shareable Community Awareness Card')
    ).toBeInTheDocument();
    expect(screen.getAllByText('Household Profile').length).toBeGreaterThan(0);
    expect(screen.queryByLabelText('OpenRouter API Key')).not.toBeInTheDocument();

    // Expand collapsible Developer GenAI Setup and save session key
    await user.click(
      screen.getByRole('button', { name: /Developer GenAI Setup/i })
    );
    await user.type(screen.getByLabelText('OpenRouter API Key'), 'sk-or-demo-key');
    await user.click(screen.getByRole('button', { name: 'Save Session Configuration' }));
    expect(window.sessionStorage.getItem('breathwise:session:openrouter_api_key')).toBe(
      'sk-or-demo-key'
    );

    // Clear All Data flow
    await user.click(screen.getByRole('button', { name: /Clear All Data/i }));
    await user.click(screen.getByRole('button', { name: /Confirm Reset/i }));
    expect(
      await screen.findByText(/All saved Breathwise data and session credentials cleared/i)
    ).toBeInTheDocument();
    expect(window.sessionStorage.getItem('breathwise:session:openrouter_api_key')).toBeNull();
  });

  it('switches city on Dashboard and closes onboarding modal on Escape key', async () => {
    mockOpenMeteoResponses(54, 20, 42);
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId('current-aqi-value')).toHaveTextContent('54');
    });

    await user.selectOptions(screen.getByLabelText('City:'), 'bengaluru-in');
    await waitFor(() => {
      expect(screen.getAllByText(/Bengaluru/i).length).toBeGreaterThan(0);
    });

    await user.click(screen.getByRole('button', { name: /Personalize/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('renders graceful ErrorBoundary fallback when a child throws', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const BrokenChild = () => {
      throw new Error('Unexpected UI error');
    };

    render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Something went wrong while rendering this view'
    );
    consoleSpy.mockRestore();
  });
});
