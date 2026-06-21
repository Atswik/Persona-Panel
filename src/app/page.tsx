"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PERSONAS, type Persona } from "@/data/personas";
import { isReaction } from "@/lib/reactions";
import ComposeForm from "@/components/ComposeForm";
import PersonaFeed, { type PersonaResult } from "@/components/PersonaFeed";

type Phase = "compose" | "feed";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("compose");
  const [idea, setIdea] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const [submittedIdea, setSubmittedIdea] = useState("");
  const [panel, setPanel] = useState<Persona[]>([]);
  const [results, setResults] = useState<Record<string, PersonaResult>>({});

  const toggle = useCallback((id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }, []);

  const fetchReaction = useCallback(
    async (ideaText: string, personaId: string) => {
      try {
        const res = await fetch("/api/react", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idea: ideaText, personaId }),
        });
        if (!res.ok) throw new Error(`status ${res.status}`);
        const data = await res.json();
        const reaction = isReaction(data.reaction) ? data.reaction : "thinking";
        setResults((prev) => ({
          ...prev,
          [personaId]: { status: "done", reaction, comment: data.comment },
        }));
      } catch {
        setResults((prev) => ({ ...prev, [personaId]: { status: "error" } }));
      }
    },
    []
  );

  const handleSubmit = useCallback(() => {
    const ideaText = idea.trim();
    if (!ideaText || selected.length === 0) return;

    const chosen = PERSONAS.filter((p) => selected.includes(p.id));
    setSubmittedIdea(ideaText);
    setPanel(chosen);
    setResults(
      Object.fromEntries(chosen.map((p) => [p.id, { status: "loading" }]))
    );
    setPhase("feed");

    chosen.forEach((p) => fetchReaction(ideaText, p.id));
  }, [idea, selected, fetchReaction]);

  const handleReset = useCallback(() => {
    setPhase("compose");
    setResults({});
    setPanel([]);
    setSubmittedIdea("");
    setIdea("");
    setSelected([]);
  }, []);

  return (
    <main className="flex flex-1 flex-col items-center px-6 py-16">
      <AnimatePresence mode="wait">
        {phase === "compose" ? (
          <motion.div
            key="compose"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.35 }}
            className="w-full flex flex-1 min-h-[70vh] items-center justify-center"
          >
            <ComposeForm
              idea={idea}
              setIdea={setIdea}
              selected={selected}
              toggle={toggle}
              onSubmit={handleSubmit}
            />
          </motion.div>
        ) : (
          <motion.div
            key="feed"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="w-full flex justify-center"
          >
            <PersonaFeed
              idea={submittedIdea}
              personas={panel}
              results={results}
              onReset={handleReset}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
