"use client";

import { PERSONAS } from "@/data/personas";

type Props = {
  idea: string;
  setIdea: (v: string) => void;
  selected: string[];
  toggle: (id: string) => void;
  onSubmit: () => void;
};

export default function ComposeForm({
  idea,
  setIdea,
  selected,
  toggle,
  onSubmit,
}: Props) {
  const canSubmit = idea.trim().length > 0 && selected.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canSubmit) onSubmit();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSubmit) onSubmit();
    }
  };

  return (
    <div className="w-full max-w-2xl flex flex-col items-center">
      <header className="text-center mb-10">
        <span className="inline-block mb-4 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium tracking-wide text-zinc-500">
          YOUR PERSONAL FOCUS GROUP
        </span>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900">
          Test your startup idea with our <br /> AI personas
        </h1>
        <p className="mt-3 text-base text-zinc-500">
          Pitch it once. Get reactions from a panel of personalities you already
          know.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="w-full flex flex-col items-center">
        <div className="w-full rounded-2xl border border-zinc-200 bg-white shadow-sm focus-within:border-zinc-400 focus-within:shadow-md transition-all">
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={4}
            autoFocus
            placeholder="Describe your startup idea... e.g. “An app that turns your grocery receipts into a personalized recipe plan.”"
            className="w-full resize-none rounded-2xl bg-transparent px-5 py-4 text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
          />
          <div className="flex items-center justify-between gap-3 border-t border-zinc-100 px-5 py-3">
            <span className="text-xs text-zinc-400">
              Press Enter to send · Shift+Enter for a new line
            </span>
            <button
              type="submit"
              disabled={!canSubmit}
              className="cursor-pointer rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-400"
            >
              Get feedback
            </button>
          </div>
        </div>

        <p className="mt-8 mb-4 text-sm font-medium text-zinc-500">
          Pick your panel{" "}
          {selected.length > 0 && (
            <span className="text-zinc-900">({selected.length} selected)</span>
          )}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {PERSONAS.map((persona) => {
            const isOn = selected.includes(persona.id);
            return (
              <button
                key={persona.id}
                type="button"
                onClick={() => toggle(persona.id)}
                aria-pressed={isOn}
                title={persona.bio}
                className={`group flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                  isOn
                    ? "border-zinc-900 bg-zinc-900 text-white shadow-sm"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
                }`}
              >
                <span className="text-base leading-none">{persona.emoji}</span>
                <span>{persona.name}</span>
              </button>
            );
          })}
        </div>
      </form>
    </div>
  );
}
