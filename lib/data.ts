import {
  zones,
  kinds,
  levels,
  frameworks,
  evidence,
  type Control,
  type Incident,
  type Asset,
  type ThreatEvent,
} from "../types/index.ts";
export function random(seed: number) {
  let n = Math.imul(seed ^ 0x9e3779b9, 0x21f0aaad);
  n = Math.imul(n ^ (n >>> 16), 0x735a2d97);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}
export function severity(risk: number) {
  return levels[risk >= 85 ? 0 : risk >= 65 ? 1 : risk >= 40 ? 2 : 3];
}
const zoneSizes = [42, 7, 18, 126, 161, 64];
const inventory = Array.from({ length: Math.max(...zoneSizes) }, (_, number) =>
  zoneSizes.flatMap((size, i) => (number < size ? [{ i, number }] : [])),
).flat();
const assetCount = inventory.length;
export function makeAssets(seed: number): Asset[] {
  return inventory.map(({ i, number }, id) => {
    return {
      id,
      host:
        [
          "plc-dock",
          "web-dmz",
          "bkt-services",
          "jump-ws",
          "lt-fin",
          "db-orders",
        ][i] +
        "-" +
        String(1 + number).padStart(3, "0"),
      kind: kinds[i],
      zone: zones[i],
      ip: "10.24." + (i + 1) + "." + (10 + number),
      risk:
        [64, 71, 88, 28, 86, 62][id] ?? Math.floor(random(seed + id) ** 4 * 72),
      external: (i === 1 && number < 5) || (i === 2 && number < 4),
      patched: ![1, 4, 5].includes(id) && random(seed - id) > 0.06,
    };
  });
}
const vectors = [
  "Credential stuffing",
  "Port scan",
  "Suspicious DNS",
  "Brute force",
  "Policy violation",
  "Anomalous traffic",
  "SQL injection",
  "Malware signature",
];
export function makeEvent(id: number, at: number): ThreatEvent {
  const r = random(id);
  return {
    id,
    at,
    target:
      random(id + 108) < 0.72
        ? Math.floor(random(2 * id) ** 2 * 12)
        : Math.floor(r * assetCount),
    name: vectors[Math.floor(random(id + 81) * 8)],
    severity: levels[r < 0.12 ? 0 : r < 0.36 ? 1 : r < 0.68 ? 2 : 3],
    source:
      ["192.0.2.", "198.51.100.", "203.0.113."][id % 3] +
      Math.ceil(random(id + 7) * 254),
    action: r < 0.19 ? "Flagged" : "Blocked",
  };
}
export const services = [
  "VPN gateway",
  "Customer portal",
  "Invoice bucket",
  "SSH jump host",
  "Mail relay",
  "Partner API",
];
const casesList = [
  "Credential stuffing against the customer portal",
  "Suspicious PowerShell on a finance laptop",
  "Public read access on the invoices bucket",
  "Impossible travel sign-in, warehouse supervisor",
  "DNS tunnel to a rare domain from prod",
  "Multiple failed VPN logins (geo-anomaly)",
  "Legacy protocol detected",
  "Unverified device enrollment",
];
export function makeIncidents(now: number): Incident[] {
  return casesList.map((title, i) => {
    const start =
      now - 1000 * [120, 360, 420, 7200, 14400, 21600, 26000, 28000][i];
    return {
      id: "INC-" + (4821 - i),
      title,
      severity: levels[[0, 1, 1, 2, 2, 2, 3, 3][i]],
      targets: [
        [1, 7, 3, 0],
        [4, 10],
        [2, 8],
        [2, 8],
        [5, 11],
        [9, 4],
        [0, 6],
        [4, 10],
      ][i],
      timeline: [
        "Detection",
        "Detection",
        "Triage",
        "Investigation",
        "Containment",
        "Containment",
        "Recovery",
      ].map((stage, j) => ({
        stage,
        at:
          start +
          [0, 12, 38, 58, 94, 126, 1200][j] *
            1000 *
            [1, 8, 6, 140, 210, 250, 10, 15][i],
        detail: (i === 0
          ? [
              "Failed logins spike +3σ",
              "Botnet watchlist hit",
              "Severity raised",
              "Scope confirmed",
              "Rate limit applied",
              "Passwords reset",
              "Access reviewed",
            ]
          : [
              "Signal received",
              "Pattern matched",
              "Case assigned",
              "Scope mapped",
              "Access isolated",
              "Evidence saved",
              "Access reviewed",
            ])[j],
      })),
    };
  });
}
export const domains = [
  "Access",
  "Network",
  "Endpoint",
  "Data",
  "Logging",
  "Vendors",
];
const checks = [
  "Access review cadence",
  "MFA for all admins",
  "EDR coverage on endpoints",
  "Encryption at rest for storage buckets",
  "Log retention ≥ 365 days",
  "Vendor access reviews",
];
export const controls: Control[] = frameworks.flatMap((framework, i) =>
  Array.from({ length: [128, 71, 50, 40][i] }, (_, j) => {
    const domain = [2, 3, 1, 4, 0, 5][j % 6];
    return {
      framework,
      id:
        ["DP", "IS", "NC", "PC"][i] +
        "-" +
        (1 + Math.floor(j / 6)) +
        "." +
        ((j % 6) + 1),
      domain: domains[domain],
      name: checks[domain],
      scope: [
        "Infrastructure",
        "Edge",
        "Cloud",
        "Finance",
        "Sales",
        "Support",
        "Storage",
        "Build",
        "Office",
        "Remote",
        "Core",
      ][Math.floor(j / 6) % 11],
      severity: levels[[0, 0, 1, 2, 0, 3][j % 6]],
      status:
        (j % 2 === 0 && j >= 4) || j >= [16, 16, 18, 2][i]
          ? "Collected"
          : evidence[[2, 3, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1][j % 12]],
    };
  }),
);
export function coverage(rows: Control[]) {
  return rows.length
    ? Math.round(
        (100 * rows.filter((c) => c.status === "Collected").length) /
          rows.length,
      )
    : 0;
}
export const health = frameworks.map((framework, i) =>
  domains.map((domain, d) =>
    Array.from({ length: 12 }, (_, week) => {
      if (week === 11)
        return coverage(
          controls.filter(
            (c) => c.framework === framework && c.domain === domain,
          ),
        );
      return Math.min(
        100,
        Math.round(
          61 +
            [10, 17, 0, -4, 8, 13][d] +
            week * 1.35 +
            random(week + d * 12 + i * 72) * 18,
        ),
      );
    }),
  ),
);
