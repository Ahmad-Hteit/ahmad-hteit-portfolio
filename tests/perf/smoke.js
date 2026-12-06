// k6 smoke test for the deployed site (P2, optional).
// Run locally: k6 run -e BASE_URL=https://ahmad-hteit.vercel.app tests/perf/smoke.js
import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = __ENV.BASE_URL || "http://localhost:3000";

export const options = {
  vus: 10,
  duration: "30s",
  thresholds: {
    http_req_duration: ["p(95)<800"],
    http_req_failed: ["rate<0.01"],
  },
};

export default function smoke() {
  const res = http.get(`${BASE_URL}/`);
  check(res, {
    "status is 200": (r) => r.status === 200,
    "has the name": (r) => r.body.includes("Ahmad Hteit"),
  });
  sleep(1);
}
