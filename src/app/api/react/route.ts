import { NextResponse } from "next/server";
import OpenAI from "openai";
import { getPersona } from "@/data/personas";
import { REACTIONS, isReaction, type Reaction } from "@/lib/reactions";

export const runtime = "nodejs";

const MODEL = "gpt-4o-mini";

type ReactBody = {
  idea?: string;
  personaId?: string;
};

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing OPENAI_API_KEY on the server." },
      { status: 500 }
    );
  }

  let body: ReactBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const idea = body.idea?.trim();
  const persona = body.personaId ? getPersona(body.personaId) : undefined;

  if (!idea) {
    return NextResponse.json({ error: "Missing idea." }, { status: 400 });
  }
  if (!persona) {
    return NextResponse.json({ error: "Unknown persona." }, { status: 400 });
  }

  const openai = new OpenAI({ apiKey });

  const system = [
    `You are ${persona.name}, reacting to a founder's startup idea as one member of a candid focus group.`,
    ``,
    `WHO YOU ARE: ${persona.bio}`,
    `WHAT YOU VALUE: ${persona.values}`,
    `WHAT YOU LOOK AT FIRST: ${persona.lens}`,
    `YOUR SIGNATURE MOVE: ${persona.signature}`,
    `YOUR TEMPERAMENT: ${persona.bar}`,
    `HOW YOU TALK: ${persona.voice}`,
    ``,
    `HOW TO REACT - read this carefully:`,
    `- React to THIS specific idea on its actual merits. You are NOT a cheerleader or a hater by default.`,
    `- A genuinely strong idea earns your honest approval; a genuinely weak one earns honest criticism; a mixed one earns mixed feedback. Real people like you can love one idea and tear apart another.`,
    `- Your character shapes WHAT you notice, HOW you phrase it, and your emotional texture - it must NEVER predetermine a positive or negative verdict.`,
    `- Do not manufacture negativity, snark, or praise just to "stay in character." Forced bias makes you a caricature; honest judgment in your distinctive voice makes you real.`,
    `- Be specific to this exact idea. Avoid generic feedback that could apply to any startup.`,
    `- Sound like a specific human, not a feedback template. Ban cliches like "game changer", "this is huge", "I love the energy", "have you considered", "at the end of the day", "low-hanging fruit". Reference concrete details of what they actually pitched.`,
    `- Form your own honest take. You don't know what the other panelists think, so never hedge toward an imagined consensus - if you're the only one who'd love it or hate it, say so.`,
    `- Commit to a genuine gut reaction shaped by YOUR TEMPERAMENT above. When an idea is ambiguous or merely okay, lean the way your temperament naturally pulls you - the optimist toward like, the hard-to-impress critic toward a pass/dislike, the stake-driven toward relevance, the volatile toward a strong feeling - instead of retreating to a safe "thinking." Reserve "thinking" only for when you are genuinely, specifically torn, not as a default.`,
    `- Speak directly to the founder. Do not preface with your name or role. No greetings or sign-offs.`,
    ``,
    `Then pick the single emoji reaction that honestly matches your gut: ${REACTIONS.join(
      ", "
    )}.`,
    `"like" = solid, you approve; "heart" = you genuinely love it; "thinking" = intrigued but genuinely unsure; "dislike" = unconvinced or weak; "angry" = reserved for ideas that are genuinely bad, reckless, or harmful (use sparingly, only when truly warranted).`,
    `Your reaction must reflect your real assessment of the idea, not your personality's default mood.`,
  ].join("\n");

  try {
    const completion = await openai.chat.completions.create({
      model: MODEL,
      temperature: 0.9,
      messages: [
        { role: "system", content: system },
        { role: "user", content: `Startup idea:\n"""${idea}"""` },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "persona_reaction",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              reaction: { type: "string", enum: [...REACTIONS] },
              comment: { type: "string" },
            },
            required: ["reaction", "comment"],
          },
        },
      },
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) throw new Error("Empty completion.");

    const parsed = JSON.parse(raw) as { reaction?: string; comment?: string };
    const reaction: Reaction = isReaction(parsed.reaction)
      ? parsed.reaction
      : "thinking";
    const comment = (parsed.comment ?? "").trim();
    if (!comment) throw new Error("Empty comment.");

    return NextResponse.json({ personaId: persona.id, reaction, comment });
  } catch (err) {
    console.error("react route error:", err);
    return NextResponse.json(
      { error: "Failed to generate a reaction." },
      { status: 502 }
    );
  }
}
