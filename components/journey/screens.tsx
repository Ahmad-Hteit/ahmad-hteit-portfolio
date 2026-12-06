import Image from "next/image";
import { projects } from "@/content/profile";
import { BrowserFrame, MonitorFrame, PhoneFrame, TerminalFrame } from "./frames";

/* All screens render their FINAL state. Station timelines (timelines.ts) animate from the start state. */

function Highlight() {
  return (
    <div data-hl className="pointer-events-none absolute top-0 left-0 z-30 rounded-[6px] border border-run bg-run/[0.08] opacity-0">
      <span data-hl-tip className="absolute top-full left-0 mt-1 rounded-[4px] border border-line bg-panel px-1.5 py-0.5 font-display text-[9px] whitespace-nowrap text-chalk" />
    </div>
  );
}

const leads = [
  ["Acme Corp", "Qualified", "$12k"],
  ["Globex", "Contacted", "$8k"],
  ["Initech", "New", "$5k"],
  ["Vandelay", "Qualified", "$21k"],
];

export function WebScreen() {
  return (
    <BrowserFrame
      label="A browser running a Playwright test against a fictional CRM: sign in, then the Leads screen"
      url={
        <>
          crm.example.com<span data-url>/leads</span>
        </>
      }
      className="aspect-[16/10.5] w-full"
    >
      <div data-root className="absolute inset-0 grid grid-cols-[24%_1fr] text-[11px] md:text-[12px]">
        <aside className="flex flex-col gap-2 border-r border-line p-3">
          <span className="mb-2 font-display text-[11px] font-bold text-chalk">crm</span>
          {["Leads", "Deals", "Contacts", "Reports"].map((x, i) => (
            <span key={x} className={`rounded-md px-2 py-1 ${i === 0 ? "bg-line text-chalk" : "text-mist"}`}>
              {x}
            </span>
          ))}
        </aside>
        <div className="relative">
          {/* Login view */}
          <div data-view="login" className="absolute inset-0 grid place-items-center opacity-0">
            <div className="w-[62%] rounded-xl border border-line bg-ink/60 p-4">
              <p className="mb-3 font-semibold text-chalk">Sign in</p>
              <p className="text-mist">Email</p>
              <div data-email-field className="mt-1 mb-2 h-7 rounded-md border border-line px-2 leading-7 text-chalk">
                <span data-email>qa@example.com</span>
              </div>
              <p className="text-mist">Password</p>
              <div className="mt-1 mb-3 h-7 rounded-md border border-line px-2 leading-7 tracking-widest text-mist">••••••••</div>
              <div data-signin className="relative grid h-7 place-items-center overflow-hidden rounded-full bg-chalk font-semibold text-ink">
                Sign in
              </div>
            </div>
          </div>
          {/* Leads view */}
          <div data-view="leads" className="absolute inset-0 p-4">
            <div className="flex items-center justify-between">
              <p data-heading className="inline-block font-display text-[16px] font-semibold text-chalk md:text-[18px]">
                Leads
              </p>
              <span className="rounded-full border border-line px-2 py-0.5 text-mist">+ New lead</span>
            </div>
            <div className="mt-3 overflow-hidden rounded-lg border border-line">
              {leads.map((row, i) => (
                <div key={row[0]} className={`grid grid-cols-[1.4fr_1fr_0.6fr] px-3 py-2 ${i ? "border-t border-line" : ""}`}>
                  <span className="text-chalk">{row[0]}</span>
                  <span className="text-mist">{row[1]}</span>
                  <span className="text-right text-mist">{row[2]}</span>
                </div>
              ))}
            </div>
          </div>
          <Highlight />
        </div>
      </div>
    </BrowserFrame>
  );
}

export function MobileScreen() {
  return (
    <PhoneFrame
      label="A phone running an Appium test on a fictional shopping app: log in, add two items, the cart badge shows 2"
      className="w-[min(62vw,250px)] md:w-[250px]"
    >
      <div data-root className="absolute inset-0 text-[11px]">
        <div data-view="login" className="absolute inset-0 flex flex-col justify-end gap-3 p-5 pb-10 opacity-0">
          <p className="font-display text-[20px] font-bold text-chalk">shop</p>
          <div className="h-8 rounded-lg border border-line" />
          <div className="h-8 rounded-lg border border-line" />
          <div data-t="login" className="relative grid h-9 place-items-center overflow-hidden rounded-full bg-chalk font-semibold text-ink">
            Log in
          </div>
        </div>
        <div data-view="shop" className="absolute inset-0 flex flex-col gap-3 p-4 pt-10">
          <div className="flex items-center justify-between">
            <p className="font-display text-[15px] font-bold text-chalk">shop</p>
            <div data-t="cart-badge" className="relative grid size-8 place-items-center rounded-full border border-line text-mist">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M5 7h14l-1.5 9h-11L5 7Zm3 0a4 4 0 0 1 8 0" />
              </svg>
              <span data-badge className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-chalk text-[9px] font-bold text-ink">
                2
              </span>
            </div>
          </div>
          {[
            ["Desk lamp", "$34"],
            ["Notebook", "$9"],
          ].map(([name, price], i) => (
            <div key={name} className="rounded-xl border border-line p-3">
              <div className="mb-2 h-16 rounded-lg bg-line/60" />
              <div className="flex items-center justify-between">
                <span className="text-chalk">{name}</span>
                <span className="text-mist">{price}</span>
              </div>
              <div
                data-t={i === 0 ? "add-to-cart" : undefined}
                className="relative mt-2 grid h-7 place-items-center overflow-hidden rounded-full border border-line text-chalk"
              >
                Add to cart
              </div>
            </div>
          ))}
        </div>
        <span data-ripple className="pointer-events-none absolute top-0 left-0 z-20 size-10 rounded-full bg-chalk/40 opacity-0" />
        <Highlight />
      </div>
    </PhoneFrame>
  );
}

/* k6-style chart geometry (viewBox 400 × 150). VUs: 0 → 50 → 200 → 0. */
const VU_PATH = "M0 146 L60 128 L120 128 L180 52 L280 52 L340 146 L400 146";
const P95_PATH =
  "M0 120 C20 116 30 112 50 114 S80 106 100 108 S130 98 150 96 S180 84 200 86 S230 80 250 82 S280 78 300 84 S330 100 350 112 S380 118 400 120";

export function LoadScreen() {
  return (
    <MonitorFrame label="A k6 dashboard for a sample load test: virtual users ramp 0 to 50 to 200 to 0, p95 stays under the 500 ms threshold" className="w-full">
      <div data-root className="p-4 text-[11px] md:p-5">
        <div className="flex items-baseline justify-between">
          <p className="font-display font-semibold text-chalk">k6 · checkout API</p>
          <p className="font-display text-mist">sample run</p>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-lg border border-line p-2">
            <p className="text-mist">VUs</p>
            <p data-vus className="font-display text-[18px] font-semibold text-chalk tabular-nums">0</p>
          </div>
          <div className="rounded-lg border border-line p-2">
            <p className="text-mist">p95 threshold</p>
            <p className="font-display text-[18px] font-semibold text-chalk">500 ms</p>
          </div>
          <div className="rounded-lg border border-line p-2">
            <p className="text-mist">Error rate</p>
            <p data-err className="font-display text-[18px] font-semibold text-chalk tabular-nums">0.2%</p>
          </div>
        </div>
        <svg viewBox="0 0 400 150" className="mt-3 h-auto w-full overflow-visible" preserveAspectRatio="none">
          <line x1="0" x2="400" y1="60" y2="60" stroke="#8A94A6" strokeDasharray="4 5" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <text x="398" y="54" textAnchor="end" fill="#8A94A6" fontSize="10" fontFamily="var(--font-martian)">
            p95 &lt; 500 ms
          </text>
          <path data-vu-path d={VU_PATH} fill="none" stroke="#3a4352" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <path data-p95-path d={P95_PATH} fill="none" stroke="#ECEFF4" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="mt-1 flex justify-between font-display text-[9px] text-mist">
          <span>0</span>
          <span>50 VUs</span>
          <span>200 VUs</span>
          <span>0</span>
        </div>
        <ul className="mt-3 space-y-1 font-display text-[10px] md:text-[11px]">
          <li data-check className="flex gap-2">
            <Tick /> http_req_duration p(95)&lt;500
          </li>
          <li data-check className="flex gap-2">
            <Tick /> http_req_failed rate&lt;0.01 · 0.2%
          </li>
        </ul>
      </div>
    </MonitorFrame>
  );
}

function Tick() {
  return (
    <span className="relative inline-grid w-3 place-items-center">
      <span data-tick-pending className="col-start-1 row-start-1 text-mist opacity-0">○</span>
      <span data-tick-pass className="col-start-1 row-start-1 text-pass">✓</span>
    </span>
  );
}

export function DataScreen() {
  return (
    <TerminalFrame
      title="mysql · redis"
      label="A split terminal: SQL returns 42 orders for user 1187, Redis returns a cart with 2 items, and the UI value 42 matches the database"
      className="aspect-[4/5] w-full sm:aspect-[16/10]"
    >
      <div data-root className="absolute inset-0 flex flex-col font-display text-[10px] leading-relaxed md:text-[11.5px]">
        <div className="grid min-h-0 flex-1 grid-cols-1 divide-y divide-line sm:grid-cols-[1.35fr_1fr] sm:divide-x sm:divide-y-0">
          <div className="p-3 md:p-4">
            <p className="text-mist">mysql&gt;</p>
            <p className="text-chalk break-words">
              <span data-sql>SELECT COUNT(*) FROM orders WHERE user_id = 1187;</span>
            </p>
            <pre data-sql-result className="mt-2 text-mist">
              {"+----------+\n| COUNT(*) |\n+----------+\n|       "}
              <span className="text-chalk">42</span>
              {" |\n+----------+"}
            </pre>
          </div>
          <div className="p-3 md:p-4">
            <p className="text-mist">redis&gt;</p>
            <p className="text-chalk">
              <span data-redis>GET cart:1187</span>
            </p>
            <p data-redis-result className="mt-2 text-chalk">{'"{\\"items\\":2}"'}</p>
          </div>
        </div>
        <div data-match className="flex items-center justify-between border-t border-line px-4 py-2.5">
          <span className="text-mist">check</span>
          <span className="flex items-center gap-2 text-chalk">
            UI 42 = DB 42
            <span className="relative inline-grid w-3 place-items-center">
              <span data-tick-pending className="col-start-1 row-start-1 text-mist opacity-0">○</span>
              <span data-tick-pass className="col-start-1 row-start-1 text-pass">✓</span>
            </span>
          </span>
        </div>
      </div>
    </TerminalFrame>
  );
}

const studio = ["twowaytech-os", "flooringstack", "baladiya360"];

export function BuildScreen() {
  const list = studio.map((slug) => projects.find((p) => p.slug === slug)!);
  const place = [
    "left-0 top-[6%] w-[58%] [transform:translateZ(-60px)_rotateY(14deg)]",
    "right-0 top-0 w-[54%] [transform:translateZ(-140px)_rotateY(-12deg)]",
    "left-[22%] bottom-0 w-[58%] [transform:translateZ(40px)]",
  ];
  return (
    <div data-root className="relative aspect-[16/11] w-full [transform-style:preserve-3d]" role="img" aria-label="TwoWayTech OS, FlooringStack and Baladiya360 shown together">
      {list.map((p, i) => (
        <div key={p.slug} data-build-card className={`absolute ${place[i]} [transform-style:preserve-3d]`}>
          <BrowserFrame url={p.live?.replace("https://", "") ?? `${p.slug}`} label={p.name} glow={i === 2 ? "amber" : "cool"} className="w-full">
            <div className="relative aspect-[16/9.5]">
              {p.image && <Image src={p.image} alt="" fill sizes="(max-width: 768px) 50vw, 420px" className="object-cover object-left-top" />}
            </div>
          </BrowserFrame>
          <p className="mt-2 hidden font-display text-[11px] text-mist sm:block">{p.name}</p>
        </div>
      ))}
    </div>
  );
}
