import React from 'react';
import { Send } from 'lucide-react';

interface ChatComposerProps {
  value: string;
  isSending: boolean;
  onChange: (next: string) => void;
  onSubmit: (event: React.FormEvent) => void;
}

/**
 * Accessible message input bar for submitting natural-language clean-air questions.
 */
export function ChatComposer({ value, isSending, onChange, onSubmit }: ChatComposerProps) {
  return (
    <form onSubmit={onSubmit} className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
      <label htmlFor="assistant-chat-input" className="sr-only">
        Ask Breathwise AI a question
      </label>
      <input
        id="assistant-chat-input"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Ask about morning walks, windows, masks, indoor air, or low-emission habits..."
        maxLength={800}
        className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
      />
      <button
        type="submit"
        disabled={!value.trim() || isSending}
        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>Send</span>
      </button>
    </form>
  );
}
