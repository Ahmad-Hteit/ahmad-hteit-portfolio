/**
 * Scripted chat intents (brief C8.3). Order matters: ties are broken by position in this array.
 * Every reply speaks about Ahmad in the third person and stays at 60 words or fewer.
 */

import { profile } from "./profile";

export type ChatBlock =
  | { type: "projects"; first?: string }
  | { type: "experience"; only?: string }
  | { type: "skills" }
  | { type: "contact" }
  | { type: "certifications" }
  | { type: "resume" }
  | { type: "link"; href: string; label: string; note: string }
  | { type: "chips" };

export type Intent = {
  id: string;
  /** Single words or short phrases. Phrases match as a whole; words tolerate one typo when 5+ letters. */
  patterns: string[];
  reply: string;
  block?: ChatBlock;
};

export const chips = [
  { label: "What he tests", prompt: "What does he test?" },
  { label: "Projects", prompt: "Show me his projects" },
  { label: "Mobile testing", prompt: "Does he do mobile testing?" },
  { label: "Tech stack", prompt: "What's his tech stack?" },
  { label: "Contact", prompt: "How do I contact him?" },
] as const;

export const assistantName = "Ahmad's assistant";
export const chatGreeting = "Hey, I'm Ahmad 👋";
export const chatIntro = "Ask my assistant about my work.";
export const chatPlaceholder = "Ask anything, e.g. does he use Appium?";
export const chatMaxLength = 500;
/** Cycled by the input's typewriter placeholder (visual only; screen readers get the static placeholder). */
export const placeholderExamples = ["does he use Appium?", "what's his k6 setup?", "show me his projects"];
export const chatNudge = "does he use Appium?";
export const chatMode = { ai: "AI · online", scripted: "Quick answers" };

export const intents: Intent[] = [
  // Only active while a CV is published; otherwise "cv"/"resume" fall through to contact below.
  ...(profile.cv
    ? [
        {
          id: "resume",
          patterns: ["cv", "resume", "résumé", "curriculum", "download cv"],
          reply: `Here's his CV as a PDF. For anything else, email is fastest: ${profile.email}.`,
          block: { type: "resume" },
        } satisfies Intent,
      ]
    : []),
  {
    id: "contact",
    patterns: ["contact", "hire", "hiring", "email", "mail", "reach", "call", "linkedin", "cv", "resume", "available", "availability"],
    reply: `Email is fastest: ${profile.email}. He's also on LinkedIn and GitHub${profile.cv ? ", and you can download his CV here" : ""}.`,
    block: { type: "contact" },
  },
  {
    id: "mobile",
    patterns: ["mobile", "appium", "android", "ios", "app testing", "et3", "phone", "phones"],
    reply:
      "Ahmad recently joined ET3 Labs, which does QA for mobile apps. He automates app flows with Appium and checks the backend data in MySQL and Redis, so the app and the database agree.",
    block: { type: "experience", only: "et3" },
  },
  {
    id: "playwright",
    patterns: ["playwright", "e2e", "end to end", "automation", "automate", "selenium", "framework", "frameworks", "regression"],
    reply:
      "At Publicis Groupe he built a Playwright + TypeScript suite for a full product module and cut its runtime from 9.5 hours to 2 (−78%) with parallel runs. Before that he automated regression with Selenium at Vanrise.",
    block: { type: "projects", first: "playwright-framework" },
  },
  {
    id: "performance",
    patterns: ["k6", "load", "performance", "stress", "soak", "spike", "latency", "p95", "grafana"],
    reply:
      "He writes k6 suites (smoke, load, stress, soak and spike) with staged ramps, custom metrics and thresholds on p95 latency and error rate, so a release ships only when they pass.",
    block: { type: "projects", first: "k6-suite" },
  },
  {
    id: "data",
    patterns: ["sql", "mysql", "redis", "mongo", "mongodb", "database", "databases", "backend", "data"],
    reply:
      "He validates data with SQL behind the UI (joins, aggregations, schema checks), which catches integration bugs that screens hide. At ET3 Labs that means MySQL and Redis, and he has worked with MongoDB too.",
  },
  {
    id: "twowaytech",
    patterns: ["twowaytech", "two way tech", "studio", "company", "startup", "freelance", "agency", "clients", "client", "business"],
    reply:
      "TwoWayTech is Ahmad's small software and AI studio in Lebanon. It builds custom software and SaaS, websites, AI agents, workflow automation and CRMs, with security checks and automated tests on every project.",
    block: {
      type: "link",
      href: "https://twowaytech-website.vercel.app",
      label: "TwoWayTech",
      note: "Software and AI studio",
    },
  },
  {
    id: "certifications",
    patterns: ["aws", "certificate", "certificates", "certification", "certifications", "certified", "istqb", "degree", "university", "education", "study", "studied"],
    reply:
      "AWS Certified SysOps Administrator – Associate (Dec 2025) and AWS Certified AI Practitioner (Apr 2025). ISTQB Foundation Level trained. BSc in Computer Science from the Lebanese University (2021–2024).",
    block: { type: "certifications" },
  },
  {
    id: "projects",
    patterns: ["project", "projects", "built", "build", "portfolio", "apps", "products", "product", "work"],
    reply:
      "Here are a few. TwoWayTech OS, FlooringStack and Baladiya360 come from his studio; the rest are test frameworks and AI apps.",
    block: { type: "projects" },
  },
  {
    id: "experience",
    patterns: ["experience", "career", "history", "jobs", "job history", "companies", "publicis", "vanrise", "nebulane", "worked"],
    reply:
      "Newest first: ET3 Labs (mobile QA), Publicis Groupe (QA automation), Vanrise Solutions (telecom QA) and Nebulane (cloud intern), with TwoWayTech running alongside.",
    block: { type: "experience" },
  },
  {
    id: "skills",
    patterns: ["skills", "skill", "stack", "tools", "tool", "tech", "technologies", "technology", "languages"],
    reply:
      "Playwright, Appium, Selenium, PyTest, k6, Postman, SQL with MySQL, Redis and MongoDB, GitHub Actions and AWS, in TypeScript, JavaScript, Python, Java, C# and Bash.",
    block: { type: "skills" },
  },
  {
    id: "what-he-tests",
    patterns: ["test", "tests", "testing", "tester", "qa", "quality", "what do you do", "what does he do", "job", "role"],
    reply:
      "End to end: web flows with Playwright, mobile apps with Appium, APIs with Postman and contract checks, load with k6, and the data behind it all with SQL. He also reviews acceptance criteria before development starts.",
  },
  {
    id: "location",
    patterns: ["where", "based", "location", "beirut", "lebanon", "remote", "timezone", "time zone", "relocate", "relocation"],
    reply:
      "He's in Beirut, Lebanon, and the card shows his local time. For questions about remote work or relocating, email him.",
  },
  {
    id: "site",
    patterns: ["this site", "website", "how was this built", "tested", "nextjs", "next js", "gsap", "lenis"],
    reply:
      "This site is built with Next.js, GSAP and Lenis, and it's tested by its own Playwright suite on every push, including this chat.",
  },
  {
    id: "about",
    patterns: ["who", "about", "yourself", "introduce", "background", "summary", "himself"],
    reply:
      "Ahmad Hteit is a QA automation engineer and software developer in Beirut. He has almost two years across CRM, marketing tech, telecom and now mobile apps at ET3 Labs, and he builds products with his studio, TwoWayTech.",
  },
  {
    id: "greeting",
    patterns: ["hi", "hello", "hey", "salam", "marhaba", "bonjour", "hola", "yo"],
    reply: "Hi! I'm Ahmad's assistant. Ask what he tests, what he's built, what he works with, or how to reach him.",
  },
];

export const fallback: Intent = {
  id: "fallback",
  patterns: [],
  reply: "I can answer questions about Ahmad's work, projects, skills, or how to reach him. Try one of these:",
  block: { type: "chips" },
};

/** Words that carry no signal for matching. */
export const stopWords = new Set([
  "a", "an", "the", "is", "are", "does", "do", "did", "he", "his", "him", "you", "your", "me", "my", "i",
  "what", "can", "of", "to", "in", "on", "for", "with", "and", "or", "any", "use", "uses", "using", "show",
  "tell", "please", "some", "it", "be", "has", "have", "know", "there", "which", "how",
]);
