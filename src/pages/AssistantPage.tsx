import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Cpu,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { useBreathwise } from '../context/BreathwiseContext';
import { askBreathwiseAssistant } from '../services/aiService';
import type { ChatMessage } from '../types';
import { AqiBadge } from '../components/common/AqiBadge';
import { Card } from '../components/common/Card';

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

export function AssistantPage() {
  const {
    airQuality,
    preferences,
    chatHistory,
    hasSessionApiKey,
    configuredModel,
    appendChatMessages,
    clearChat,
  } = useBreathwise();

  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);
  const [lastWarning, setLastWarning] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory.length, isSending]);

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || isSending) return;

    setInput('');
    setIsSending(true);
    setLastWarning(null);
    setLastFailedQuestion(null);

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const result = await askBreathwiseAssistant(trimmed, {
      reading: airQuality,
      preferences,
      history: [...chatHistory, userMessage],
    });

    if (result.warningMessage) {
      setLastWarning(result.warningMessage);
      setLastFailedQuestion(trimmed);
    }

    const assistantMessage: ChatMessage = {
      id: `assistant-${Date.now() + 1}`,
      role: 'assistant',
      content: result.content,
      timestamp: new Date().toISOString(),
      source: result.source,
      modelUsed: result.modelUsed,
      error: result.warningMessage,
    };

    appendChatMessages([userMessage, assistantMessage]);
    setIsSending(false);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div className="space-y-4">
      {/* Context Banner */}
      <Card ariaLabel="Assistant context summary">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
              <Bot className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  Context-Aware Clean Air Assistant
                </h2>
                <AqiBadge category={airQuality.category} size="sm" />
              </div>
              <p className="text-xs text-slate-600">
                Using {airQuality.location.name} AQI {airQuality.aqi} (PM2.5: {airQuality.pm25}{' '}
                µg/m³) • Family of {preferences.familySize}
                {preferences.hasChildren ? ' • Children' : ''}
                {preferences.hasElderly ? ' • Elderly' : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasSessionApiKey ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>OpenRouter Live ({configuredModel})</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-900">
                <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Rule-Based Assistant Mode</span>
              </span>
            )}
            {chatHistory.length > 0 && (
              <button
                type="button"
                onClick={clearChat}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Chat</span>
              </button>
            )}
          </div>
        </div>
      </Card>

      {lastWarning && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{lastWarning}</span>
          </div>
          {lastFailedQuestion && (
            <button
              type="button"
              onClick={() => void sendQuestion(lastFailedQuestion)}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-400 bg-white px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Suggested Questions Sidebar */}
        <Card as="section" ariaLabel="Suggested questions" className="lg:col-span-1">
          <h3 className="text-sm font-bold text-slate-900">Suggested Questions</h3>
          <p className="mt-1 text-xs text-slate-600">
            Click any prompt to get AQI-aware guidance for {airQuality.location.name}.
          </p>
          <div className="mt-3 flex flex-col gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isSending}
                onClick={() => void sendQuestion(q)}
                className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-left text-xs font-medium text-slate-800 transition-colors hover:border-teal-300 hover:bg-teal-50 disabled:opacity-60"
              >
                {q}
              </button>
            ))}
          </div>
        </Card>

        {/* Chat Thread & Composer */}
        <Card as="section" ariaLabel="Conversation window" className="flex h-[34rem] flex-col lg:col-span-2">
          <div
            role="log"
            aria-live="polite"
            aria-label="Conversation messages"
            className="flex-1 space-y-4 overflow-y-auto pr-1"
          >
            {chatHistory.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                  <Bot className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">
                  Ask Breathwise AI about today&apos;s air quality
                </h3>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-600">
                  Get tailored, affordable steps for Indian households based on {airQuality.location.name}&apos;s current AQI ({airQuality.aqi} — {airQuality.category}). Works with OpenRouter free models or offline rule-based fallback.
                </p>
              </div>
            ) : (
              chatHistory.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white">
                        <Bot className="h-4 w-4" aria-hidden="true" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                        isUser
                          ? 'bg-teal-700 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-900'
                      }`}
                    >
                      {!isUser && (
                        <div className="mb-2 flex flex-wrap items-center gap-1.5">
                          {msg.source === 'ai' ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-900">
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              <span>AI Generated ({msg.modelUsed ?? 'OpenRouter'})</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-sky-300 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-900">
                              <Cpu className="h-3 w-3" aria-hidden="true" />
                              <span>Rule-Based Fallback</span>
                            </span>
                          )}
                        </div>
                      )}

                      <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    </div>

                    {isUser && (
                      <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700">
                        <User className="h-4 w-4" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {isSending && (
              <div className="flex items-center gap-2.5" role="status" aria-label="Assistant is typing">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-700 text-white">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-600">
                  Analyzing {airQuality.location.name} AQI ({airQuality.aqi}) and preparing guidance...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
            <label htmlFor="assistant-chat-input" className="sr-only">
              Ask Breathwise AI a question
            </label>
            <input
              id="assistant-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about morning walks, windows, masks, indoor air, or low-emission habits..."
              maxLength={800}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
