"use client";

import { X, AlertTriangle } from "lucide-react";

interface Props {
  message: string;
  onDismiss: () => void;
}

export function QuotaBanner({ message, onDismiss }: Props) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-900">
      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-500" />
      <span className="flex-1 leading-relaxed">
        <span className="font-semibold">API quota reached — </span>
        {message.replace(
          "https://aistudio.google.com",
          ""
        )}{" "}
        <a
          href="https://aistudio.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline font-medium hover:text-amber-700"
        >
          Check usage at AI Studio
        </a>
      </span>
      <button
        onClick={onDismiss}
        aria-label="Dismiss"
        className="shrink-0 p-0.5 rounded hover:bg-amber-100 transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
