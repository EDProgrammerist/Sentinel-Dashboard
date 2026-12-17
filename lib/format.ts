export const time = (ms: number) =>
  Number.isFinite(ms) ? new Date(ms).toISOString().slice(11, 19) : "—";
export const duration = (ms: number) =>
  [3600, 60, 1]
    .map((d, i) =>
      String(Math.floor(ms / 1000 / d) % (i ? 60 : 1e9)).padStart(2, "0"),
    )
    .join(":");
export const colors = {
  Critical: "#ff365e",
  High: "#ff8836",
  Medium: "#ffca12",
  Low: "#1af5d4",
};
