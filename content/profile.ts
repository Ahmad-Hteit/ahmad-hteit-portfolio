/**
 * Single source of truth for every fact on the site.
 * Edit this file (and content/chat.ts) and push: Vercel redeploys automatically.
 * Facts come from the portfolio brief (C8). Do not add employers, dates, numbers or clients that aren't true.
 */

export type Track = "main" | "branch";

export type Experience = {
  id: string;
  company: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  points: string[];
  stack: string[];
  track: Track;
  link?: string;
};

export const profile = {
  name: "Ahmad Hteit",
  firstName: "Ahmad",
  lastName: "Hteit",
  role: "QA automation engineer and software developer",
  location: { city: "Beirut", country: "Lebanon", countryCode: "LB", timezone: "Asia/Beirut", coords: "33.89° N, 35.50° E" },
  // TODO(Ahmad): confirm the official company name "ET3 Labs".
  now: { company: "ET3 Labs", text: "Now at ET3 Labs, testing mobile apps" },
  // TODO(Ahmad): confirm the availability wording.
  availability: "Open to collaboration",
  lede: "I write the tests that keep web and mobile apps honest (Playwright, Appium, k6), and I build products with my studio, TwoWayTech.",
  summary:
    "QA automation engineer with almost two years across CRM, marketing technology, telecom and now mobile apps. I write Playwright and Appium suites, load-test APIs with k6, check the data behind the screen with SQL, and build products at TwoWayTech.",
  annotation: "breaks things for a living",
  email: "ahmad.hoteit.qa@gmail.com",
  links: {
    github: "https://github.com/Ahmad-Hteit",
    linkedin: "https://www.linkedin.com/in/ahmad-hoteit-1a57a9318/",
    twowaytech: "https://twowaytech-website.vercel.app",
    source: "https://github.com/Ahmad-Hteit/ahmad-hteit-portfolio",
  },
  /** Set to null if there is no CV; every CV button hides. Published by `node scripts/prepare-assets.mjs --cv`,
   *  which removes the phone number from the PDF. */
  // TODO(Ahmad): the current CV has no ET3 Labs role yet. Drop an updated PDF in _input/ and re-run the script.
  cv: "/cv/Ahmad-Hteit-CV.pdf" as string | null,
  photo: "/images/ahmad.webp" as string | null,
  /** Tall crop of the same photo for the About feature (828×1254, from _input/photo.jpg). */
  portrait: "/images/ahmad-portrait.webp" as string | null,
  /** The readout on the About portrait. */
  portraitLabel: "Ahmad Hteit · QA + Dev · Beirut",
  avatar: "/images/avatar.webp" as string | null,
  building: { name: "TwoWayTech OS", href: "https://twowaytech-website.vercel.app" },
  principles: [
    "I read the acceptance criteria before the code exists.",
    "I check the database, not just the screen.",
    "A flaky test is a bug, so I fix it.",
  ],
  proof: {
    label: "Regression suite runtime",
    before: 9.5,
    after: 2,
    unit: "h",
    caption: "−78% · Publicis Groupe",
  },
  education: {
    degree: "BSc Computer Science",
    school: "Lebanese University, Faculty of Sciences",
    place: "Beirut",
    years: "2021–2024",
  },
  certifications: [
    { name: "AWS Certified SysOps Administrator – Associate", date: "Dec 2025" },
    { name: "AWS Certified AI Practitioner", date: "Apr 2025" },
    // Trained, NOT certified. Never write "certified" for ISTQB.
    { name: "ISTQB Foundation Level", date: "Trained" },
  ],
  experience: [
    {
      id: "et3",
      company: "ET3 Labs",
      role: "QA engineer, mobile apps", // TODO(Ahmad): exact job title
      period: "2026 – Present", // TODO(Ahmad): start month
      location: "Lebanon", // TODO(Ahmad): city or remote
      summary: "QA for mobile apps.",
      points: [
        "Automating mobile app flows with Appium.",
        "Checking what the app shows against what the backend stored, with SQL on MySQL and lookups in Redis.",
      ],
      // TODO(Ahmad): add the other ET3 tools (e.g. Appium Inspector, ADB, a device cloud) only if true.
      stack: ["Appium", "MySQL", "Redis"],
      track: "main",
    },
    {
      id: "publicis",
      company: "Publicis Groupe",
      role: "QA Automation Engineer (Product Specialist)",
      period: "Sep 2025 – 2026", // TODO(Ahmad): end month, or "Present" if still there
      location: "Beirut",
      summary: "CRM and marketing-technology platforms for a global marketing and communications group.",
      points: [
        "Built and maintained an end-to-end Playwright + TypeScript suite covering a full product module, replacing manual regression across core workflows.",
        "Cut that module's suite runtime from 9.5 hours to 2 hours (−78%) by refactoring for parallel execution and leaner setup and teardown.",
        "Wrote k6 load, stress and soak suites for critical REST endpoints, with thresholds and custom metrics validating p95 latency and error-rate SLAs before release sign-off.",
        "Reviewed user stories and acceptance criteria with developers, Product Owners and the Engineering Director before development, and designed scenarios from business rules.",
        "Ran manual, exploratory and API integration testing (contracts, auth flows, data integrity) and owned the defect lifecycle from reproduction to verification.",
        "Piloted AI-assisted testing with Playwright Agents (Planner, Generator, Healer), documented framework standards and onboarded peers.",
      ],
      stack: ["Playwright", "TypeScript", "Playwright Agents", "k6", "REST APIs", "Postman", "SQL"],
      track: "main",
    },
    {
      id: "vanrise",
      company: "Vanrise Solutions",
      role: "Quality Assurance Engineer",
      period: "Feb 2025 – Jul 2025",
      location: "Beirut",
      summary: "Telecom software: routing, billing and interconnect systems.",
      points: [
        "Automated core CRM and business-workflow regression with Selenium WebDriver.",
        "Tested calculation-heavy billing and routing modules with functional, exploratory and regression testing, writing cases straight from business requirements.",
        "Validated REST APIs and back-end data flows with SQL against expected schemas and business rules, catching integration defects the UI never showed.",
      ],
      stack: ["Selenium WebDriver", "SQL", "REST APIs", "Agile"],
      track: "main",
    },
    {
      id: "nebulane",
      company: "Nebulane",
      role: "Cloud Systems Administrator Intern",
      period: "Aug 2024 – Nov 2024",
      location: "Sin El Fil",
      summary: "AWS operations.",
      points: [
        "Managed AWS environments (EC2, S3, IAM) with least-privilege access and used AWS monitoring for reliability and performance tuning.",
      ],
      stack: ["AWS EC2", "S3", "IAM", "CloudWatch"],
      track: "main",
    },
    {
      id: "twowaytech",
      company: "TwoWayTech",
      role: "Founder", // TODO(Ahmad): confirm title
      period: "Present", // TODO(Ahmad): start year
      location: "Lebanon",
      summary: "A three-person software and AI studio building for businesses worldwide.",
      points: [
        "Builds custom software and SaaS, websites, AI agents and assistants, workflow automation, and custom CRMs and internal tools, with security checks and automated tests on every project.",
        "Products include TwoWayTech OS, FlooringStack and Baladiya360.",
      ],
      stack: [],
      link: "https://twowaytech-website.vercel.app",
      track: "branch",
    },
  ] satisfies Experience[] as Experience[],
};

export type ProjectStatus = "Live" | "Invite-only" | "Sign-in required" | "Code private";

export type Project = {
  slug: string;
  name: string;
  kind: string;
  description: string;
  status: ProjectStatus;
  stack: string[];
  live?: string;
  code?: string;
  /** Code link renders only when true. */
  isPublic: boolean;
  /** Path under /public, or null for the stylized preview. */
  image: string | null;
  // TODO(Ahmad): optional detail-panel fields. They stay hidden until filled, and only with real facts.
  /** Your role on the project, e.g. "Built the test suite and the CI pipeline". */
  role?: string;
  /** Outcomes you can stand behind, one per line. */
  results?: string[];
};

export const projects: Project[] = [
  {
    slug: "twowaytech-os",
    name: "TwoWayTech OS",
    kind: "Product · TwoWayTech",
    description: "The AI-powered operating system TwoWayTech runs its business on: an invite-only workspace.",
    status: "Invite-only",
    stack: ["AI-powered", "Invite-only workspace"],
    live: "https://twowaytech-os.vercel.app",
    isPublic: false,
    image: "/projects/twowaytech-os.webp",
  },
  {
    slug: "flooringstack",
    // TODO(Ahmad): TwoWayTech's site calls it "Flooring Suite", so pick one name.
    name: "FlooringStack",
    kind: "SaaS · US flooring companies",
    description:
      "A multi-tenant operations platform for US flooring companies, built as a SaaS any flooring business can subscribe to.",
    status: "Sign-in required",
    stack: ["SaaS", "Multi-tenant"],
    live: "https://flooringstack.com",
    isPublic: false,
    image: "/projects/flooringstack.webp",
  },
  {
    slug: "baladiya360",
    // TODO(Ahmad): the domain spells it "baladeya", so pick one spelling.
    // TODO(Ahmad): https://baladeya360.com didn't load on 2026-12-06, so there's no live link. Add `live` back once it's up.
    name: "Baladiya360",
    kind: "Platform · Lebanon",
    description: "A platform for Lebanese municipalities and their unions.",
    status: "Sign-in required",
    stack: ["Municipal platform"],
    isPublic: false,
    image: "/projects/baladiya360.webp",
  },
  {
    slug: "playwright-framework",
    name: "Playwright E2E framework",
    kind: "Test automation",
    description:
      "A scalable TypeScript framework on the Page Object Model, with fixtures, environment config, parallel execution and CI-ready reporting.",
    status: "Code private",
    stack: ["Playwright", "TypeScript", "GitHub Actions"],
    // TODO(Ahmad): make the repo public, then set isPublic to true.
    code: "https://github.com/Ahmad-Hteit/playwright-automation",
    isPublic: false,
    image: null,
  },
  {
    slug: "k6-suite",
    name: "k6 API performance suite",
    kind: "Performance",
    description:
      "Smoke, load, stress and soak scenarios with staged ramps, custom metrics, threshold gates and Grafana output.",
    status: "Code private",
    stack: ["k6", "Grafana"],
    // TODO(Ahmad): make the repo public, then set isPublic to true.
    code: "https://github.com/Ahmad-Hteit/k6-performance-testing",
    isPublic: false,
    image: null,
  },
  {
    slug: "storypilot",
    name: "StoryPilot",
    kind: "AI app",
    description: "An AI storytelling app on Azure AI services that turns a prompt into a structured, context-aware story.",
    status: "Code private",
    stack: ["Azure AI", "LLM"],
    // TODO(Ahmad): make the repo public, then set isPublic to true.
    code: "https://github.com/Ahmad-Hteit/storypilot",
    isPublic: false,
    image: null,
  },
  {
    slug: "deepseek-chat",
    name: "DeepSeek-style chatbot",
    kind: "AI app",
    description: "A full-stack AI chat app built with Next.js and React.",
    status: "Live",
    stack: ["Next.js", "React", "AI chat"],
    live: "https://deepseek-taupe-one.vercel.app",
    code: "https://github.com/Ahmad-Hteit/deepseek",
    isPublic: true,
    image: "/projects/deepseek-chat.webp",
  },
];

export type ArchiveProject = { name: string; tech: string; oneLiner: string; code: string; demo?: string };

export const archive: ArchiveProject[] = [
  {
    name: "Bank website",
    tech: "HTML, CSS, JavaScript",
    oneLiner: "A responsive banking site with sign-up and login, an admin panel and transaction cards",
    code: "https://github.com/Ahmad-Hteit/Bank-Website",
    demo: "https://vimeo.com/1077063908/a23ca9763a",
  },
  {
    name: "Uni Grade Controller",
    tech: "PHP, MySQL",
    oneLiner: "A web app for managing university grades and schedules",
    code: "https://github.com/Ahmad-Hteit/Php-MYSQL-Schedule-System",
    demo: "https://vimeo.com/1077063812/dd1490e83e",
  },
  {
    name: "Movie website",
    tech: "Java Spring",
    oneLiner: "A full-stack movie app",
    code: "https://github.com/Ahmad-Hteit/Movie-Website-Full-Stack",
    demo: "https://vimeo.com/1077094942/8f778edcbb",
  },
  {
    name: "AI sentiment analysis",
    tech: "Python, NLP",
    oneLiner: "A model that classifies text as positive, negative or neutral",
    code: "https://github.com/Ahmad-Hteit/AI-Sentiment-Analysis",
  },
  {
    name: "Flutter apps",
    tech: "Flutter",
    oneLiner: "E-commerce, to-do and QR-reader apps",
    code: "https://github.com/Ahmad-Hteit/Flutter-QR-Scanner",
    demo: "https://vimeo.com/1077101925/f235f7b188",
  },
  {
    name: "Snake game",
    tech: "Java",
    oneLiner: "The classic game",
    code: "https://github.com/Ahmad-Hteit/Snack-Game",
    demo: "https://vimeo.com/1077076984/5a9ac5bc78",
  },
];

export type SkillGroup = { group: string; tools: string[] };

export const skills: SkillGroup[] = [
  {
    group: "Test automation",
    tools: ["Playwright (TypeScript)", "Playwright Agents", "Selenium WebDriver", "PyTest", "Page Object Model", "Parallel and cross-browser runs"],
  },
  // TODO(Ahmad): add other mobile tools.
  { group: "Mobile testing", tools: ["Appium"] },
  {
    group: "API testing",
    tools: ["REST", "Postman", "Contract and schema validation", "Auth flows", "API chaining", "JSON/XML"],
  },
  {
    group: "Performance",
    tools: ["k6 (load, stress, soak, spike)", "Thresholds and custom metrics", "p95/p99 analysis", "Grafana"],
  },
  { group: "Data", tools: ["SQL", "MySQL", "Redis", "MongoDB"] },
  { group: "CI/CD and tooling", tools: ["Git", "GitHub", "GitHub Actions", "Jira", "Allure and HTML reports"] },
  { group: "Cloud and OS", tools: ["AWS (EC2, S3, IAM, CloudWatch)", "Linux", "Windows"] },
  { group: "Languages", tools: ["TypeScript", "JavaScript", "Python", "Java", "C#", "Bash"] },
  { group: "Building", tools: ["Next.js", "React", "LLM apps (Azure AI, DeepSeek)", "PHP", "Java Spring", "Flutter"] },
  {
    group: "Process",
    tools: [
      "Agile/Scrum",
      "SDLC and STLC",
      "Test strategy and planning",
      "Exploratory and regression testing",
      "Defect lifecycle",
      "Acceptance-criteria review",
      "ISTQB Foundation (trained)",
    ],
  },
];

/** Where Ahmad used each tool. Keys match chip labels in `skills`. Tools without an entry show only their group. */
export const usedIn: Record<string, string[]> = {
  "Playwright (TypeScript)": ["Publicis Groupe", "Playwright E2E framework", "This site"],
  "Playwright Agents": ["Publicis Groupe"],
  "k6 (load, stress, soak, spike)": ["Publicis Groupe", "k6 API performance suite"],
  "Selenium WebDriver": ["Vanrise Solutions"],
  Appium: ["ET3 Labs"],
  MySQL: ["ET3 Labs", "Uni Grade Controller"],
  Redis: ["ET3 Labs"],
  SQL: ["Publicis Groupe", "Vanrise Solutions", "ET3 Labs"],
  REST: ["Publicis Groupe", "Vanrise Solutions"],
  Postman: ["Publicis Groupe", "Vanrise Solutions"],
  "AWS (EC2, S3, IAM, CloudWatch)": ["Nebulane", "AWS certifications"],
  "GitHub Actions": ["Playwright E2E framework", "This site"],
  "Next.js": ["DeepSeek-style chatbot", "This site"],
  React: ["DeepSeek-style chatbot", "This site"],
  "LLM apps (Azure AI, DeepSeek)": ["StoryPilot", "DeepSeek-style chatbot"],
  PHP: ["Uni Grade Controller"],
  Java: ["Movie website", "Snake game"],
  "Java Spring": ["Movie website"],
  Flutter: ["Flutter apps"],
  Python: ["AI sentiment analysis"],
  TypeScript: ["Publicis Groupe", "Playwright E2E framework", "This site"],
};

export const marqueeTools = [
  "Playwright",
  "Appium",
  "k6",
  "Selenium",
  "PyTest",
  "Postman",
  "SQL",
  "MySQL",
  "Redis",
  "MongoDB",
  "GitHub Actions",
  "AWS",
  "TypeScript",
  "Python",
  "Next.js",
];

/** Journey stations (C7.4). */
export const journey = [
  {
    id: "web",
    spec: "web.spec",
    title: "End to end, in a real browser",
    caption:
      "Playwright and TypeScript suites that replace manual regression. At Publicis Groupe I cut one module's suite from 9.5 hours to 2.",
    steps: [
      "await page.goto('/login')",
      "await page.getByLabel('Email').fill('qa@example.com')",
      "await page.getByRole('button', { name: 'Sign in' }).click()",
      "await expect(page.getByRole('heading', { name: 'Leads' })).toBeVisible()",
    ],
  },
  {
    id: "mobile",
    spec: "mobile.spec",
    title: "On phones, through Appium",
    caption: "Now at ET3 Labs: mobile apps tested with Appium, with MySQL and Redis checks so the app and the backend agree.",
    // TODO(Ahmad): switch the snippet language if ET3 Labs uses Java or Python.
    steps: [
      "await driver.$('~login').click()",
      "await driver.$('~add-to-cart').click()",
      "expect(await driver.$('~cart-badge').getText()).toBe('2')",
    ],
  },
  {
    id: "load",
    spec: "load.spec",
    title: "Load before launch",
    caption: "k6 load, stress, soak and spike tests, with thresholds that decide whether a release ships.",
    steps: ["stages: 0 → 50 → 200 → 0 VUs", "http_req_duration p(95) < 500ms", "http_req_failed rate < 1%"],
  },
  {
    id: "data",
    spec: "data.spec",
    title: "The screen says 42. Does the database?",
    caption: "I validate the data behind the UI with SQL. That's where integration bugs hide.",
    steps: ["SELECT COUNT(*) FROM orders WHERE user_id = 1187;", "GET cart:1187", "UI 42 = DB 42"],
  },
  {
    id: "build",
    spec: "build.spec",
    title: "And I build things too",
    caption: "With TwoWayTech I build SaaS platforms, CRMs and AI agents, and I test them like a QA.",
    steps: ["TwoWayTech OS", "FlooringStack", "Baladiya360"],
  },
] as const;

export const sections = [
  { id: "hero", spec: "hero.spec", label: "Intro" },
  { id: "journey", spec: "journey.spec", label: "How I test" },
  { id: "about", spec: "about.spec", label: "About" },
  { id: "experience", spec: "experience.spec", label: "Experience" },
  { id: "projects", spec: "projects.spec", label: "Projects" },
  { id: "skills", spec: "skills.spec", label: "Skills" },
  { id: "contact", spec: "contact.spec", label: "Contact" },
] as const;

export const navLinks = [
  { id: "journey", label: "How I test" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
] as const;

/** The six @boot test titles. They must match tests/*.spec.ts exactly. */
export const bootTests = [
  { title: "hero renders", ms: 212 },
  { title: "works on a 360px screen", ms: 188 },
  { title: "keyboard reachable", ms: 141 },
  { title: "no console errors", ms: 96 },
  { title: "chat answers", ms: 233 },
  { title: "ships to production", ms: 305 },
] as const;

export const site = {
  title: "Ahmad Hteit: QA automation engineer and software developer",
  repo: "Ahmad-Hteit/ahmad-hteit-portfolio",
  ciBadge: "https://github.com/Ahmad-Hteit/ahmad-hteit-portfolio/actions/workflows/e2e.yml/badge.svg",
  ciRuns: "https://github.com/Ahmad-Hteit/ahmad-hteit-portfolio/actions/workflows/e2e.yml",
};
