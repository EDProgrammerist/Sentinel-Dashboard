export const zones = [
  "Warehouse OT",
  "DMZ",
  "Cloud",
  "Endpoints",
  "Office",
  "Data center",
] as const;
export type Zone = (typeof zones)[number];
export const levels = ["Critical", "High", "Medium", "Low"] as const;
export type Severity = (typeof levels)[number];
export const kinds = [
  "Controller",
  "Server",
  "Object storage",
  "Workstation",
  "Laptop",
  "Database",
] as const;
export interface Asset {
  id: number;
  host: string;
  zone: Zone;
  kind: (typeof kinds)[number];
  ip: string;
  risk: number;
  external: boolean;
  patched: boolean;
}
export interface ThreatEvent {
  id: number;
  at: number;
  target: number;
  source: string;
  name: string;
  severity: Severity;
  action: "Blocked" | "Flagged";
}
export interface TimelineEvent {
  at: number;
  stage: string;
  detail: string;
}
export interface Incident {
  id: string;
  title: string;
  severity: Severity;
  targets: number[];
  timeline: TimelineEvent[];
}
export const frameworks = [
  "SECURE-27",
  "Data Shield",
  "CloudTrust L2",
  "PaySafe 4",
] as const;
export type Framework = (typeof frameworks)[number];
export const evidence = ["Collected", "Pending", "Expired", "Missing"] as const;
export interface Control {
  id: string;
  domain: string;
  scope: string;
  severity: Severity;
  name: string;
  framework: Framework;
  status: (typeof evidence)[number];
}
