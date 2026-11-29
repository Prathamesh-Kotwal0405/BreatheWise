import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Bot, Cpu, RotateCcw, Send, Sparkles, Trash2 } from 'lucide-react';
import { useBreathwise } from '../context/BreathwiseContext';
import { askBreathwiseAssistant } from '../services/aiService';
import type { ChatMessage } from '../types';
import { ChatMessageBubble } from '../components/assistant/ChatMessageBubble';
import { SuggestedQuestionsPanel } from '../components/assistant/SuggestedQuestionsPanel';
import { AqiBadge } from '../components/common/AqiBadge';
import { Card } from '../components/common/Card';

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
        <SuggestedQuestionsPanel
          cityName={airQuality.location.name}
          disabled={isSending}
          onSelectQuestion={(q) => void sendQuestion(q)}
        />

        <Card
          as="section"
          ariaLabel="Conversation window"
          className="flex h-[34rem] flex-col lg:col-span-2"
        >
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
                  Get tailored, affordable steps for Indian households based on{' '}
                  {airQuality.location.name}&apos;s current AQI ({airQuality.aqi} —{' '}
                  {airQuality.category}). Works with OpenRouter free models or offline rule-based
                  fallback.
                </p>
              </div>
            ) : (
              chatHistory.map((msg) => <ChatMessageBubble key={msg.id} message={msg} />)
            )}

            {isSending && (
              <div
                className="flex items-center gap-2.5"
                role="status"
                aria-label="Assistant is typing"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-700 text-white">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-600">
                  Analyzing {airQuality.location.name} AQI ({airQuality.aqi}) and preparing
                  guidance...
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
