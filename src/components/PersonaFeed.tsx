"use client";

import { motion } from "framer-motion";
import type { Accent, Persona } from "@/data/personas";
import { REACTION_META, type Reaction } from "@/lib/reactions";

export type PersonaResult = {
  status: "loading" | "done" | "error";
  reaction?: Reaction;
  comment?: string;
};

type Props = {
  idea: string;
  personas: Persona[];
  results: Record<string, PersonaResult>;
  onReset: () => void;
};

const ACCENT_RING: Record<Accent, string> = {
  slate: "ring-slate-200 bg-slate-50",
  orange: "ring-orange-200 bg-orange-50",
  violet: "ring-violet-200 bg-violet-50",
  emerald: "ring-emerald-200 bg-emerald-50",
  rose: "ring-rose-200 bg-rose-50",
  amber: "ring-amber-200 bg-amber-50",
  cyan: "ring-cyan-200 bg-cyan-50",
  indigo: "ring-indigo-200 bg-indigo-50",
  teal: "ring-teal-200 bg-teal-50",
  fuchsia: "ring-fuchsia-200 bg-fuchsia-50",
};

function ReactionBadge({ reaction }: { reaction: Reaction }) {
  const meta = REACTION_META[reaction];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${meta.className}`}
    >
      <span className="text-sm leading-none">{meta.emoji}</span>
      {meta.label}
    </span>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex gap-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-zinc-300"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </span>
  );
}

function PersonaCard({
  persona,
  result,
  index,
}: {
  persona: Persona;
  result: PersonaResult;
  index: number;
}) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.4) }}
      className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-full text-xl ring-2 ${
              ACCENT_RING[persona.accent]
            }`}
          >
            {persona.emoji}
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">{persona.name}</p>
            <p className="text-xs text-zinc-400">{persona.tagline}</p>
          </div>
        </div>
        {result.status === "done" && result.reaction && (
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
          >
            <ReactionBadge reaction={result.reaction} />
          </motion.div>
        )}
      </div>

      <div className="mt-3.5 pl-[3.5rem]">
        {result.status === "loading" && (
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <TypingDots />
            <span>reacting…</span>
          </div>
        )}
        {result.status === "error" && (
          <p className="text-sm text-zinc-400 italic">
            …stayed suspiciously quiet. (Couldn&apos;t generate a reaction.)
          </p>
        )}
        {result.status === "done" && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[15px] leading-relaxed text-zinc-700"
          >
            {result.comment}
          </motion.p>
        )}
      </div>
    </motion.li>
  );
}

export default function PersonaFeed({
  idea,
  personas,
  results,
  onReset,
}: Props) {
  const doneCount = personas.filter(
    (p) => results[p.id]?.status === "done"
  ).length;
  const allDone = doneCount + personas.filter((p) => results[p.id]?.status === "error").length === personas.length;

  return (
    <div className="w-full max-w-2xl">
      <div className="mb-5 flex items-center justify-between">
        <span className="text-sm text-zinc-400">
          {allDone
            ? `${doneCount} of ${personas.length} weighed in`
            : `Gathering reactions… (${doneCount}/${personas.length})`}
        </span>
        <button
          onClick={onReset}
          className="cursor-pointer rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50"
        >
          New idea
        </button>
      </div>

      {/* The idea, reframed as a post */}
      <motion.div
        layout
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white">
            You
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">Your pitch</p>
            <p className="text-xs text-zinc-400">to the panel</p>
          </div>
        </div>
        <p className="mt-4 text-[17px] leading-relaxed text-zinc-800 whitespace-pre-wrap">
          {idea}
        </p>
      </motion.div>

      <div className="my-5 flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-zinc-400">
        <span className="h-px flex-1 bg-zinc-200" />
        The panel reacts
        <span className="h-px flex-1 bg-zinc-200" />
      </div>

      <ul className="flex flex-col gap-3.5">
        {personas.map((persona, i) => (
          <PersonaCard
            key={persona.id}
            persona={persona}
            index={i}
            result={results[persona.id] ?? { status: "loading" }}
          />
        ))}
      </ul>
    </div>
  );
}
