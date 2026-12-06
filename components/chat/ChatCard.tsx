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
  chatMode,
  chatNudge,
  chatPlaceholder,
  chips,
  placeholderExamples,
  type ChatBlock,
} from "@/content/chat";
import { whenBootDone } from "@/lib/boot";
import { useFxReady } from "@/lib/fx-ready";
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
  // After an AI failure the card keeps answering from the scripted engine, and says so in its header.
  const [aiDown, setAiDown] = useState(false);
  const aiLive = aiEnabled && !aiDown;
  const isMobile = useMediaQuery("(max-width: 767px)");
  const reduced = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const [focused, setFocused] = useState(false);
  // The typewriter placeholder starts with the other effects (first interaction); until then the static one shows.
  const fx = useFxReady();
  const [powered, setPowered] = useState(false);
  const [nudge, setNudge] = useState(false);
  const touched = useRef(false);

  const sheet = expanded && isMobile;

  // Power-on, once per page view, right after the boot hands off: scan line, ring lights up, greeting types in.
  useEffect(() => whenBootDone(() => setPowered(true)), []);

  // Idle nudge: if nobody touches the chat within 10 s of power-on, a hint bubbles out once per session.
  useEffect(() => {
    if (!powered) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem("ah-nudge") === "1";
    } catch {}
    if (seen) return;
    const t = window.setTimeout(() => {
      if (touched.current) return;
      setNudge(true);
      try {
        sessionStorage.setItem("ah-nudge", "1");
      } catch {}
    }, 10_000);
    return () => window.clearTimeout(t);
  }, [powered]);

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
      touched.current = true;
      setNudge(false);
      setInput("");
      setExpanded(true);
      const user: ChatMessage = { id: nextId(), role: "user", text, done: true };
      const history = [...messages, user];
      setMessages(history);

      // sessionStorage "ah-chat" = "scripted" pins the scripted engine (the test suite uses it on AI-enabled deploys).
      let pinned = false;
      try {
        pinned = sessionStorage.getItem("ah-chat") === "scripted";
      } catch {}
      if (aiLive && !pinned) {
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
          setAiDown(true);
        }
      }

      const intent = matchIntent(text);
      setMessages((prev) => [...prev, { id: nextId(), role: "assistant", text: intent.reply, block: intent.block, done: true }]);
    },
    [aiLive, busy, messages],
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
      onPointerDown={() => {
        touched.current = true;
        setNudge(false);
      }}
      data-power={powered ? "on" : "off"}
      className={
        sheet
          ? "chat-card fixed inset-0 z-[60] flex flex-col overscroll-contain bg-panel p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
          : `chat-card glass relative flex flex-col rounded-[24px] p-4 md:p-6 xl:min-h-[360px] ${expanded ? "md:h-[70vh]" : ""}`
      }
    >
      {!sheet && (
        <span aria-hidden className="chat-ring">
          <span className="chat-ring-spin" />
        </span>
      )}
      {!sheet && <span aria-hidden className="chat-scan" />}
      <div className="flex items-center gap-3">
        <span className="avatar-glow flex-none max-[400px]:scale-90">
          {profile.avatar ? (
            <Image src={profile.avatar} alt="Ahmad's avatar" width={44} height={44} className="size-11 rounded-full bg-[#c6d6f7] object-cover" />
          ) : (
            <span className="grid size-11 place-items-center rounded-full bg-line font-display text-sm font-bold">AH</span>
          )}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
          <p className="truncate font-display text-[13px] font-semibold whitespace-nowrap text-chalk">{assistantName}</p>
          <p data-chat-mode={aiLive ? "ai" : "scripted"} className="flex flex-none items-center gap-2 font-display text-[11px] whitespace-nowrap text-mist sm:text-[12px]">
          <span className={`chat-status-dot ${aiLive ? "is-ai" : ""}`} aria-hidden />
          {aiLive ? chatMode.ai : chatMode.scripted}
        </p>
        </div>
        {expanded && (
          <button type="button" onClick={collapse} className="btn btn-ghost -my-1 -mr-1 size-11 p-0" aria-label="Collapse chat">
            <CloseIcon />
          </button>
        )}
      </div>
      <div className={expanded ? "mt-3" : "mt-5 md:mt-6"}>
        <h2 id={titleId} className={`leading-tight font-semibold text-chalk ${expanded ? "text-lg" : "text-[22px] md:text-[24px]"}`}>
          <span className="sr-only">{chatGreeting}</span>
          <TypedGreeting text={chatGreeting} run={powered && !reduced} />
        </h2>
        <p className="mt-1 text-[16px] leading-snug text-mist">{chatIntro}</p>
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

      <div className={`mt-auto flex flex-wrap gap-2 pt-7 ${expanded ? "hidden md:flex" : ""}`} role="group" aria-label="Suggested questions">
        {chips.map((c) => (
          <button key={c.label} type="button" onClick={() => send(c.prompt)} className="chip chat-chip min-h-11">
            {c.label}
          </button>
        ))}
      </div>

      <form
        className="chat-input relative mt-3 flex min-h-14 items-center gap-2 rounded-full bg-ink/70 p-1.5 pl-5"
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
          onChange={(e) => {
            setInput(e.target.value);
            touched.current = true;
            setNudge(false);
          }}
          onFocus={() => {
            setFocused(true);
            touched.current = true;
            setNudge(false);
          }}
          onBlur={() => setFocused(false)}
          placeholder={chatPlaceholder}
          data-typewriter={powered && fx && !reduced ? "on" : "off"}
          className="min-h-11 min-w-0 flex-1 bg-transparent text-[16px] text-chalk outline-none placeholder:text-mist data-[typewriter=on]:placeholder:text-transparent"
        />
        {powered && fx && !reduced && !input && <TypewriterHint paused={focused} />}
        <button
          type="submit"
          aria-label="Send"
          disabled={busy}
          className="btn-run relative isolate grid size-11 flex-none place-items-center rounded-full text-ink transition-opacity disabled:opacity-50"
        >
          <SendIcon />
        </button>
      </form>
      {nudge && !expanded && (
        <button
          type="button"
          className="chat-nudge"
          onClick={() => {
            setNudge(false);
            send(chatNudge);
          }}
        >
          Try: {chatNudge}
        </button>
      )}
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

/**
 * Types the greeting in once on power-on. Server HTML (and reduced motion) shows it whole. Writes the DOM directly
 * (no React render per character).
 */
function TypedGreeting({ text, run }: { text: string; run: boolean }) {
  const shown = useRef<HTMLSpanElement>(null);
  const rest = useRef<HTMLSpanElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!run || !shown.current || !rest.current || !caret.current) return;
    const chars = Array.from(text);
    let i = 0;
    const paint = () => {
      shown.current!.textContent = chars.slice(0, i).join("");
      rest.current!.textContent = chars.slice(i).join("");
      caret.current!.hidden = i >= chars.length;
    };
    paint();
    const t = window.setInterval(() => {
      i++;
      paint();
      if (i >= chars.length) window.clearInterval(t);
    }, 45);
    return () => window.clearInterval(t);
  }, [run, text]);
  return (
    <span aria-hidden className="typed-greeting">
      <span ref={shown}>{text}</span>
      <span ref={caret} className="type-caret" hidden />
      <span ref={rest} className="invisible" />
    </span>
  );
}

/** Visual typewriter placeholder cycling example questions; pauses while the input has focus. DOM-driven. */
function TypewriterHint({ paused }: { paused: boolean }) {
  const out = useRef<HTMLSpanElement>(null);
  const pos = useRef({ i: 0, len: 0, dir: 1 });
  useEffect(() => {
    if (paused) return;
    let t = 0;
    const step = () => {
      const s = pos.current;
      const full = placeholderExamples[s.i];
      let delay = s.dir === 1 ? 55 : 22;
      if (s.dir === 1 && s.len >= full.length) {
        s.dir = -1;
        delay = 1800;
      } else if (s.dir === -1 && s.len <= 0) {
        s.i = (s.i + 1) % placeholderExamples.length;
        s.dir = 1;
        delay = 350;
      } else {
        s.len += s.dir;
      }
      if (out.current) out.current.textContent = placeholderExamples[s.i].slice(0, s.len);
      t = window.setTimeout(step, delay);
    };
    t = window.setTimeout(step, 400);
    return () => window.clearTimeout(t);
  }, [paused]);
  return (
    <span aria-hidden className="pointer-events-none absolute inset-y-0 left-5 right-16 flex items-center overflow-hidden text-[16px] whitespace-nowrap text-mist">
      Ask: <span ref={out} className="ml-1" />
      <span className="type-caret" />
    </span>
  );
}
