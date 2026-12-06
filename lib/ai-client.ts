"use client";

import type { ChatMessage } from "@/components/chat/ChatCard";
import type { ChatBlock } from "@/content/chat";

export type Partial = { text: string; block?: ChatBlock };

/** Placeholder until Phase 4 wires the AI route. Throwing makes the card fall back to the scripted engine. */
export async function askAssistant(_history: ChatMessage[], _onUpdate: (p: Partial) => void): Promise<Partial> {
  throw new Error("AI chat not wired yet");
}
