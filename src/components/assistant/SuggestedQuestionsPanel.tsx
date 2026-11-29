import { Card } from '../common/Card';

const SUGGESTED_QUESTIONS: string[] = [
  'How can I protect my family from today’s pollution?',
  'Is it safe to go for a morning walk?',
  'How can I improve indoor air quality without buying an expensive purifier?',
  'What precautions should children take during severe smog?',
  'How can I reduce my daily carbon footprint?',
  'What should I do if AQI reaches 300?',
  'Is opening windows safe today?',
  'Suggest an affordable low-emission routine for my family.',
];

interface SuggestedQuestionsPanelProps {
  cityName: string;
  disabled: boolean;
  onSelectQuestion: (question: string) => void;
}

/**
 * Displays quick-tap clean-air prompt starters tailored to the active city.
 */
export function SuggestedQuestionsPanel({
  cityName,
  disabled,
  onSelectQuestion,
}: SuggestedQuestionsPanelProps) {
  return (
    <Card as="section" ariaLabel="Suggested questions" className="lg:col-span-1">
      <h3 className="text-sm font-bold text-slate-900">Suggested Questions</h3>
      <p className="mt-1 text-xs text-slate-600">
        Click any prompt to get AQI-aware guidance for {cityName}.
      </p>
      <div className="mt-3 flex flex-col gap-2">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={disabled}
            onClick={() => onSelectQuestion(q)}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-xs font-medium text-slate-800 transition-colors hover:border-teal-300 hover:bg-teal-50 disabled:opacity-60"
          >
            {q}
          </button>
        ))}
      </div>
    </Card>
  );
}
