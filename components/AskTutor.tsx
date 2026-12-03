'use client';

/** Puts a ready-made question into the tutor's message box (it does not send it). */
export function askTutor(text: string) {
  window.dispatchEvent(new CustomEvent('altrion:ask', { detail: text }));
}

export default function AskTutor({ text, label, className = 'chip' }: { text: string; label?: string; className?: string }) {
  return (
    <button type="button" className={className} onClick={() => askTutor(text)} title="Put this question in the tutor box">
      {label ?? text}
    </button>
  );
}
