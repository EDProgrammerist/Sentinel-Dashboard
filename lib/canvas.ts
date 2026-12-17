export const hubs = [
  [376, 130],
  [665, 116],
  [521, 272],
  [256, 287],
  [511, 205],
  [762, 267],
];
export const project = (x: number, y: number, unit: number) => ({
  x: (x - y) * unit,
  y: (x + y) * unit * 0.5,
});
export function diamondHit(x: number, y: number, unit: number, height: number) {
  return Math.abs(x) + 2 * Math.max(-y - height, y, 0) <= unit;
}
export const tau = 2 * Math.PI;
export function line(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  u: number,
  v: number,
  color: string,
) {
  c.strokeStyle = color;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.stroke();
}
export function dot(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
