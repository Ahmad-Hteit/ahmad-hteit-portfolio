"use client";

import { parseJsonEventStream, readUIMessageStream, uiMessageChunkSchema, type UIMessage, type UIMessageChunk } from "ai";
import type { ChatMessage } from "@/components/chat/ChatCard";
import type { ChatBlock } from "@/content/chat";

export type Partial = { text: string; block?: ChatBlock };

const TOOL_BLOCKS = new Set(["projects", "experience", "skills", "contact", "certifications"]);

function toPartial(message: UIMessage): Partial {
  let text = "";
  let block: ChatBlock | undefined;
  for (const part of message.parts) {
    if (part.type === "text") text += part.text;
    else if (part.type.startsWith("tool-") && "state" in part && part.state === "output-available" && "output" in part) {
      const out = part.output as { type?: string } | undefined;
      if (out?.type && TOOL_BLOCKS.has(out.type)) block = out as ChatBlock;
    }
  }
  return { text: text.trim(), block };
}

/**
 * Streams an answer from /api/chat (AI SDK UI message stream). Throws on any error, timeout or empty answer,
 * and the chat card then falls back to the scripted engine.
 */
export async function askAssistant(history: ChatMessage[], onUpdate: (p: Partial) => void): Promise<Partial> {
  const messages = history.slice(-8).map((m) => ({ role: m.role, content: m.text }));
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok || !res.body) throw new Error(`chat ${res.status}`);

  const chunks = parseJsonEventStream({ stream: res.body, schema: uiMessageChunkSchema() }).pipeThrough(
    new TransformStream<{ success: boolean; value?: UIMessageChunk; error?: unknown }, UIMessageChunk>({
      transform(result, controller) {
        if (!result.success) throw result.error;
        controller.enqueue(result.value!);
      },
    }),
  );

  let last: Partial = { text: "" };
  let failed = false;
  for await (const message of readUIMessageStream({
    stream: chunks,
    onError: () => {
      failed = true;
    },
  })) {
    last = toPartial(message);
    if (last.text) onUpdate(last);
  }
  if (failed || !last.text) throw new Error("empty answer");
  return last;
}
