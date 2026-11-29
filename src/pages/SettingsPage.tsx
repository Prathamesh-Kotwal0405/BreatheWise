import { ShieldCheck } from 'lucide-react';
import { useBreathwise } from '../hooks/useBreathwise';
import { Card } from '../components/common/Card';
import { CommunityAwarenessCard } from '../components/common/CommunityAwarenessCard';
import { DeveloperAiConfigCard } from '../components/settings/DeveloperAiConfigCard';
import { HouseholdProfileCard } from '../components/settings/HouseholdProfileCard';
import { ResetDataCard } from '../components/settings/ResetDataCard';

export function SettingsPage() {
  const {
    preferences,
    hasSessionApiKey,
    configuredModel,
    updateAiSessionSettings,
    clearAiSessionKey,
    resetAllData,
    setIsOnboardingOpen,
  } = useBreathwise();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <HouseholdProfileCard preferences={preferences} onEdit={() => setIsOnboardingOpen(true)} />
        <CommunityAwarenessCard />
      </div>

      <Card as="section" ariaLabel="Privacy and browser storage">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Privacy &amp; Local Storage</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Your household preferences, daily planner progress, impact history, and chat history
              are stored locally in your browser&apos;s{' '}
              <code className="rounded bg-slate-100 px-1">localStorage</code> and are never sent to
              a Breathwise backend server.
            </p>
          </div>
        </div>
      </Card>

      <DeveloperAiConfigCard
        hasSessionApiKey={hasSessionApiKey}
        configuredModel={configuredModel}
        onSaveConfig={updateAiSessionSettings}
        onClearSessionKey={clearAiSessionKey}
      />

      <ResetDataCard onResetAll={resetAllData} />
    </div>
  );
}
