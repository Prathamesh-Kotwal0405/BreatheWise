import React from 'react';
import { Bot, Cpu, Sparkles, User } from 'lucide-react';
import type { ChatMessage } from '../../types';

/**
 * Renders a single user or assistant chat bubble with explicit AI vs Rule-Based Fallback attribution.
 */
export const ChatMessageBubble = React.memo(function ChatMessageBubble({
  message,
}: {
  message: ChatMessage;
}) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white">
          <Bot className="h-4 w-4" aria-hidden="true" />
        </div>
      )}

      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
          isUser ? 'bg-teal-700 text-white' : 'border border-slate-200 bg-slate-50 text-slate-900'
        }`}
      >
        {!isUser && (
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {message.source === 'ai' ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-900">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>AI Generated ({message.modelUsed ?? 'OpenRouter'})</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-sky-300 bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-900">
                <Cpu className="h-3 w-3" aria-hidden="true" />
                <span>Rule-Based Fallback</span>
              </span>
            )}
          </div>
        )}

        <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
      </div>

      {isUser && (
        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700">
          <User className="h-4 w-4" aria-hidden="true" />
        </div>
      )}
    </div>
  );
});
