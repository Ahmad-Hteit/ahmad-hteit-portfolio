import { profile } from "../content/profile";
import { expect, test } from "./fixtures";

test("ships to production @boot", async ({ request }) => {
  const home = await request.get("/");
  expect(home.status()).toBe(200);
  const html = await home.text();
  expect(html).toContain("<title>Ahmad Hteit: QA automation engineer and software developer</title>");
  expect(html).toContain('"@type":"Person"');

  // The CV ships only once a phone-free version exists (profile.cv is null until then).
  if (profile.cv) {
    const cv = await request.get(profile.cv);
    expect(cv.status()).toBe(200);
    expect(cv.headers()["content-type"]).toContain("application/pdf");
  }

  for (const path of ["/sitemap.xml", "/robots.txt", "/opengraph-image", "/icon.svg"]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
  }
  expect((await request.get("/opengraph-image")).headers()["content-type"]).toContain("image/png");
});

test("no phone number anywhere on the page", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).not.toMatch(/\+?961[\s-]?\d{1,2}[\s-]?\d{3}[\s-]?\d{3}/);
  expect(html).not.toMatch(/tel:/);
});
