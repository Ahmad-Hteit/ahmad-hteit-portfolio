"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, m } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  assistantName,
  chatGreeting,
  chatIntro,
  chatMaxLength,
  chatPlaceholder,
  chips,
  type ChatBlock,
} from "@/content/chat";
import { profile } from "@/content/profile";
import { matchIntent } from "@/lib/chat-engine";
import { getLenis } from "@/lib/scroll";
import { useMediaQuery, useReducedMotion } from "@/lib/use-reduced-motion";
import { CloseIcon, SendIcon } from "@/components/chrome/icons";
// Rich blocks only render after a reply, so they load on demand.
const ChatBlockView = dynamic(() => import("./blocks").then((m) => m.ChatBlockView), { ssr: false });

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  block?: ChatBlock;
  /** False while an AI reply is still streaming in. */
  done?: boolean;
};

let seq = 0;
const nextId = () => `m${++seq}`;

export function ChatCard({ aiEnabled = false }: { aiEnabled?: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const reduced = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const titleId = useId();

  const sheet = expanded && isMobile;

  // Marks the card interactive (tests wait for it; before hydration Enter would submit the native form).
  useEffect(() => {
    cardRef.current?.setAttribute("data-hydrated", "");
  }, []);

  // Lock page scroll while the mobile sheet is open.
  useEffect(() => {
    if (!sheet) return;
    const lenis = getLenis();
    lenis?.stop();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = prev;
    };
  }, [sheet]);

  const collapse = useCallback(() => setExpanded(false), []);

  // "/" focuses the chat from anywhere except inside another field. "Ask the assistant" buttons dispatch chat:focus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [contenteditable='true']") || t.isContentEditable)) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    const onFocusRequest = () => {
      cardRef.current?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
      const lenis = getLenis();
      if (lenis && cardRef.current) lenis.scrollTo(cardRef.current, { offset: -120 });
      setTimeout(() => inputRef.current?.focus({ preventScroll: true }), reduced ? 0 : 700);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("chat:focus", onFocusRequest);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("chat:focus", onFocusRequest);
    };
  }, [reduced]);

  // Keep the newest message in view. Only when there is a conversation: any programmatic scroll during load
  // makes Chrome stop recording LCP for the page.
  useEffect(() => {
    const el = threadRef.current;
    if (!el || messages.length === 0) return;
    el.scrollTo({ top: el.scrollHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [messages]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, chatMaxLength);
      if (!text || busy) return;
      setInput("");
      setExpanded(true);
      const user: ChatMessage = { id: nextId(), role: "user", text, done: true };
      const history = [...messages, user];
      setMessages(history);

      if (aiEnabled) {
        setBusy(true);
        const id = nextId();
        try {
          const { askAssistant } = await import("@/lib/ai-client");
          let started = false;
          const final = await askAssistant(history, (partial) => {
            if (!started) {
              started = true;
              setMessages((prev) => [...prev, { id, role: "assistant", text: partial.text, block: partial.block, done: false }]);
            } else {
              setMessages((prev) => prev.map((msg) => (msg.id === id ? { ...msg, ...partial, done: false } : msg)));
            }
          });
          setMessages((prev) => {
            const exists = prev.some((msg) => msg.id === id);
            const msg: ChatMessage = { id, role: "assistant", text: final.text, block: final.block, done: true };
            return exists ? prev.map((x) => (x.id === id ? msg : x)) : [...prev, msg];
          });
          setBusy(false);
          return;
        } catch {
          // Any error or timeout: fall back to the scripted engine silently.
          setMessages((prev) => prev.filter((msg) => msg.id !== id));
          setBusy(false);
        }
      }

      const intent = matchIntent(text);
      setMessages((prev) => [...prev, { id: nextId(), role: "assistant", text: intent.reply, block: intent.block, done: true }]);
    },
    [aiEnabled, busy, messages],
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      collapse();
    }
  };

  return (
    <m.section
      ref={cardRef}
      id="chat"
      aria-labelledby={titleId}
      data-expanded={expanded ? "true" : "false"}
      role={sheet ? "dialog" : undefined}
      aria-modal={sheet ? true : undefined}
      layout={!isMobile && !reduced ? "size" : false}
      transition={{ type: "spring", stiffness: 260, damping: 32 }}
      onKeyDown={onKeyDown}
      className={
        sheet
          ? "fixed inset-0 z-[60] flex flex-col overscroll-contain bg-panel p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
          : `relative flex flex-col rounded-[20px] border border-line bg-panel p-4 md:p-5 ${expanded ? "md:h-[70vh]" : ""}`
      }
    >
      <div className="flex items-start gap-3">
        {profile.avatar ? (
          <Image
            src={profile.avatar}
            alt="Ahmad's avatar"
            width={48}
            height={48}
            className="size-12 flex-none rounded-full bg-[#c6d6f7] object-cover"
          />
        ) : (
          <span className="grid size-12 flex-none place-items-center rounded-full bg-line font-display text-sm font-bold">AH</span>
        )}
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-lg leading-snug font-semibold text-chalk">
            {chatGreeting}
          </h2>
          <p className="text-[15px] leading-snug text-mist">{chatIntro}</p>
        </div>
        {expanded && (
          <button type="button" onClick={collapse} className="btn btn-ghost -mt-1 -mr-1 size-11 p-0" aria-label="Collapse chat">
            <CloseIcon />
          </button>
        )}
      </div>

      <div
        ref={threadRef}
        data-lenis-prevent
        className={`no-scrollbar mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain ${expanded ? "" : "hidden"}`}
      >
        <ol aria-live="polite" aria-relevant="additions" aria-label="Conversation" className="flex flex-col gap-3 pb-2">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <m.li
                key={msg.id}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className={msg.role === "user" ? "flex justify-end" : "flex flex-col gap-2"}
              >
                {msg.role === "user" ? (
                  <p className="max-w-[85%] rounded-[16px] rounded-br-md bg-line px-3.5 py-2 text-[15px]">
                    <span className="sr-only">You: </span>
                    {msg.text}
                  </p>
                ) : (
                  <AssistantMessage msg={msg} reduced={reduced} onChip={send} />
                )}
              </m.li>
            ))}
          </AnimatePresence>
          {busy && !messages.some((x) => x.role === "assistant" && x.done === false) && (
            <li className="font-display text-[13px] text-mist" aria-hidden>
              thinking…
            </li>
          )}
        </ol>
      </div>

      <div className={`mt-4 flex flex-wrap gap-2 ${expanded ? "hidden md:flex" : ""}`} role="group" aria-label="Suggested questions">
        {chips.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => send(c.prompt)}
            className="chip min-h-11 transition-colors hover:border-mist hover:bg-line/50 md:min-h-9"
          >
            {c.label}
          </button>
        ))}
      </div>

      <form
        className="mt-3 flex items-center gap-2 rounded-full border border-line bg-ink/70 p-1 pl-4 focus-within:border-run focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-run"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <label htmlFor="chat-input" className="sr-only">
          Ask Ahmad&apos;s assistant
        </label>
        <input
          ref={inputRef}
          id="chat-input"
          name="question"
          type="text"
          autoComplete="off"
          enterKeyHint="send"
          maxLength={chatMaxLength}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={chatPlaceholder}
          className="min-h-11 min-w-0 flex-1 bg-transparent text-[16px] text-chalk outline-none placeholder:text-mist"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={busy}
          className="grid size-11 flex-none place-items-center rounded-full bg-run text-ink transition-opacity disabled:opacity-50"
        >
          <SendIcon />
        </button>
      </form>
    </m.section>
  );
}

function AssistantMessage({ msg, reduced, onChip }: { msg: ChatMessage; reduced: boolean; onChip: (p: string) => void }) {
  const words = msg.text.split(/(\s+)/);
  const streaming = msg.done === false;
  const instant = reduced || streaming;
  const [revealed, setRevealed] = useState(instant ? words.length : 0);
  // Streaming and reduced-motion replies show every word at once; otherwise words reveal two at a time.
  const shown = instant ? words.length : revealed;
  const complete = shown >= words.length;

  useEffect(() => {
    if (instant || revealed >= words.length) return;
    const t = setTimeout(() => setRevealed((n) => Math.min(words.length, n + 2)), 32);
    return () => clearTimeout(t);
  }, [revealed, words.length, instant]);

  return (
    <>
      <p className="font-display text-[11px] text-mist" aria-hidden>
        {assistantName}
      </p>
      <p className="-mt-1 max-w-[95%] text-[15px] leading-relaxed text-chalk">
        <span className="sr-only">{assistantName}: {msg.text}</span>
        <span aria-hidden>
          {words.map((w, i) => (
            <span key={i} className="transition-opacity duration-300" style={{ opacity: i < shown ? 1 : 0 }}>
              {w}
            </span>
          ))}
        </span>
      </p>
      {msg.block && complete && !streaming && (
        <m.div
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <ChatBlockView block={msg.block} onChip={onChip} />
        </m.div>
      )}
    </>
  );
}
