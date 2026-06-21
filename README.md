# Persona Panel

Stress-test your startup idea against a focus group of opinionated AI personas.

Pitch an idea once, pick a panel, and get instant reactions — each persona responds in their own voice with an emoji gut-reaction (👍 ❤️ 🤔 👎 😡) and a short, in-character comment. It's like running your idea past the people who'd actually make or break it, instead of getting one bland, agreeable AI answer.

## Why

A single LLM tends to give you a polite, hedged, "that's a great idea!" response. Real feedback comes from a *spread* of perspectives - the investor who mostly cares about scale, the customer who just wants their problem solved, the journalist hunting for the bad angle. Persona Panel simulates that diversity so you can see where an idea genuinely lands.

The personas are designed around **temperament, not bias**: each one has an emotional baseline that shapes *how* they react, but every persona stays honest about the actual idea. An optimist still pans a genuinely bad idea; a hard-nosed critic still falls for a brilliant one.

## The panel

| Persona | What they care about |
| --- | --- |
| 🧓 The Startup Veteran | Survival, distribution, the landmines that actually kill companies |
| 🤨 The Skeptic | The one load-bearing assumption — prove it |
| 🛠️ The Engineer | What's genuinely hard here, and what breaks at 10x |
| 🎨 The Design Lead | Whether the core experience will actually feel good |
| 🛒 The Target User | Is this a real pain for me, and worth switching for? |
| 🔒 The Privacy Hawk | What data you collect and what happens when it leaks |
| 💰 The VC | Market size, moat, scalability — is it venture-scale? |
| 📰 The Skeptical Journalist | The angle that makes this look bad |
| 🧑‍💻 The Potential Hire | Would they quit their job to work on this? |
| 🦈 The Competitor CEO | Is this a threat — ignore it, copy it, acquire it, or crush it? |

## How it works

1. The user types a startup idea and selects one or more personas.
2. On submit, the compose view animates away and the idea appears as a "post."
3. For each selected persona, the app calls `POST /api/react`, which prompts the model in that persona's voice and returns a structured `{ reaction, comment }`.
4. Reactions stream in as cards, each with the persona's emoji verdict and comment.

Persona definitions (bio, values, lens, signature move, temperament, and voice) live in `src/data/personas.ts`. Adjusting the panel is just editing that file.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) + React 19 + TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/) for the compose → feed transition
- [OpenAI API](https://platform.openai.com) (`gpt-4o-mini`) with JSON-schema structured output

## Getting started

Add your OpenAI API key to `.env.local`:

```bash
OPENAI_API_KEY=sk-...
```

Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project structure

```
src/
├── app/
│   ├── api/react/route.ts   # Persona reaction endpoint (OpenAI call + prompt)
│   ├── layout.tsx           # Root layout, metadata, light-mode theme
│   ├── page.tsx             # Orchestrates compose ⇄ feed phases
│   └── globals.css
├── components/
│   ├── ComposeForm.tsx      # Idea input + persona selection
│   └── PersonaFeed.tsx      # The pitch post + reaction cards
├── data/
│   └── personas.ts          # All persona definitions
└── lib/
    └── reactions.ts         # Reaction set + display metadata
```

<!-- ## A note on how this was built

This project is **entirely vibecoded** - every line of it was written through conversational, AI-assisted development rather than hand-authored. The UI, the API route, the persona definitions, and even this README were produced by describing intent in plain language and iterating on the results. The persona design in particular went through many rounds of back-and-forth tuning (balancing reaction diversity without baking in bias) entirely through conversation. Treat it as a vibecoded experiment, not battle-tested production code. -->

> [!NOTE]
> This project is **entirely vibecoded** - every line of it was written through conversational, AI-assisted development rather than hand-authored. The UI, the API route, the persona definitions, and even this README were produced by describing intent in plain language and iterating on the results. The persona design in particular went through many rounds of back-and-forth tuning (balancing reaction diversity without baking in bias) entirely through conversation. Treat it as a vibecoded experiment, not battle-tested production code.