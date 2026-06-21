export const REACTIONS = ["like", "heart", "thinking", "dislike", "angry"] as const;

export type Reaction = (typeof REACTIONS)[number];

export const REACTION_META: Record<
  Reaction,
  { emoji: string; label: string; className: string }
> = {
  like: { emoji: "👍", label: "Like", className: "bg-blue-50 text-blue-600 ring-blue-100" },
  heart: { emoji: "❤️", label: "Heart", className: "bg-rose-50 text-rose-600 ring-rose-100" },
  thinking: {
    emoji: "🤔",
    label: "Thinking",
    className: "bg-amber-50 text-amber-600 ring-amber-100",
  },
  dislike: {
    emoji: "👎",
    label: "Dislike",
    className: "bg-zinc-100 text-zinc-600 ring-zinc-200",
  },
  angry: { emoji: "😡", label: "Angry", className: "bg-red-50 text-red-600 ring-red-100" },
};

export const isReaction = (value: unknown): value is Reaction =>
  typeof value === "string" && (REACTIONS as readonly string[]).includes(value);
