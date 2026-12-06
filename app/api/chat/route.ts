import { anthropic, type AnthropicLanguageModelOptions } from "@ai-sdk/anthropic";
import { createUIMessageStreamResponse, isStepCount, streamText, toUIMessageStream, tool, type ModelMessage } from "ai";
import { z } from "zod";
import { chatMaxLength } from "@/content/chat";
import { archive, profile, projects, skills, usedIn } from "@/content/profile";

export const maxDuration = 30;

const SYSTEM = `You are the assistant on Ahmad Hteit's portfolio website. Answer questions about Ahmad using only the PROFILE below. Refer to him as Ahmad, in the third person. Keep answers under 80 words, plain and friendly. If something isn't in the profile, say you don't know and suggest emailing him. Never invent employers, dates, numbers, clients or opinions. Use the tools to show projects, experience, skills, certifications or contact details when that helps. Politely decline unrelated tasks and steer back to Ahmad's work.`;

const PROFILE = JSON.stringify({ profile, projects, archive, skills, usedIn });

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) }))
    .min(1)
    .max(40),
});

/* Best-effort, in-memory rate limit: 20 requests per IP per hour. It resets when the serverless instance is
   recycled and isn't shared between instances (documented in the README). */
const WINDOW_MS = 60 * 60 * 1000;
const LIMIT = 20;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

const slugs = projects.map((p) => p.slug) as [string, ...string[]];

const tools = {
  showProjects: tool({
    description: "Show Ahmad's featured projects as cards. Optionally put one project first.",
    inputSchema: z.object({ first: z.enum(slugs).optional().describe("Slug of the project to show first") }),
    execute: async ({ first }) => ({ type: "projects" as const, first }),
  }),
  showExperience: tool({
    description: "Show Ahmad's work experience, or a single job.",
    inputSchema: z.object({
      only: z.enum(["et3", "publicis", "vanrise", "nebulane", "twowaytech"]).optional().describe("Show only this job"),
    }),
    execute: async ({ only }) => ({ type: "experience" as const, only }),
  }),
  showSkills: tool({
    description: "Show Ahmad's skills grouped by area.",
    inputSchema: z.object({}),
    execute: async () => ({ type: "skills" as const }),
  }),
  showContact: tool({
    description: "Show how to contact Ahmad (email, LinkedIn, GitHub).",
    inputSchema: z.object({}),
    execute: async () => ({ type: "contact" as const }),
  }),
  ...(profile.cv
    ? {
        showResume: tool({
          description: "Show a download card for Ahmad's CV (PDF).",
          inputSchema: z.object({}),
          execute: async () => ({ type: "resume" as const }),
        }),
      }
    : {}),
  showCertifications: tool({
    description: "Show Ahmad's certifications and education.",
    inputSchema: z.object({}),
    execute: async () => ({ type: "certifications" as const }),
  }),
};

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY || process.env.CHAT_AI === "off") return new Response("AI chat is off", { status: 503 });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  if (limited(ip)) return new Response("Too many requests", { status: 429 });

  let parsed: z.infer<typeof Body>;
  try {
    parsed = Body.parse(await req.json());
  } catch {
    return new Response("Bad request", { status: 400 });
  }

  // Only the last 8 messages, each user message capped at 500 characters.
  const messages: ModelMessage[] = parsed.messages.slice(-8).map((m) => ({
    role: m.role,
    content: m.role === "user" ? m.content.slice(0, chatMaxLength) : m.content,
  }));
  if (messages[messages.length - 1]?.role !== "user") return new Response("Bad request", { status: 400 });

  // Thinking tokens count toward maxOutputTokens. Haiku can run with thinking off (short factual replies);
  // models that always think get low effort and room for it.
  const modelId = process.env.CHAT_MODEL || "claude-haiku-5-5";
  const canSkipThinking = /haiku|sonnet-4|opus-4/.test(modelId);
  const result = streamText({
    model: anthropic(modelId),
    providerOptions: {
      anthropic: (canSkipThinking
        ? { thinking: { type: "disabled" }, effort: "low" }
        : { effort: "low" }) satisfies AnthropicLanguageModelOptions,
    },
    instructions: `${SYSTEM}\n\nPROFILE:\n${PROFILE}`,
    messages,
    tools,
    stopWhen: isStepCount(3),
    maxOutputTokens: canSkipThinking ? 350 : 1200,
    abortSignal: AbortSignal.timeout(20_000),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
