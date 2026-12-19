import { useEffect, useEffectEvent, useRef } from "react";
export type Draw = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  reducedMotion: boolean,
) => boolean;
export function useCanvas(draw: Draw, running: boolean) {
  const ref = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const redraw = useRef<() => void>(null);
  const paint = useEffectEvent(draw);
  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let frame = 0,
      last = 0,
      visible = true;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function render(now: number) {
      frame = 0;
      if (!canvas || !context) return;
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        dpr = Math.min(devicePixelRatio, 2);
      if (!w || !h) return;
      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      context.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      context.clearRect(0, 0, w, h);
      if (last) elapsed.current += Math.min(100, now - last);
      last = now;
      context.save();
      const animating = paint(
        context,
        w,
        h,
        motion.matches ? 3000 : elapsed.current,
        motion.matches,
      );
      context.restore();
      if (
        animating &&
        running &&
        !motion.matches &&
        visible &&
        !document.hidden
      )
        frame = requestAnimationFrame(render);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(render);
    }
    redraw.current = () => {
      if (!frame && visible && !document.hidden) {
        last = 0;
        frame = requestAnimationFrame(render);
      }
    };
    const resize = new ResizeObserver(refresh);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    });
    observer.observe(canvas);
    resize.observe(canvas);
    document.addEventListener("visibilitychange", refresh);
    motion.addEventListener("change", refresh);
    window.addEventListener("resize", refresh);
    return () => {
      redraw.current = null;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", refresh);
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", refresh);
      motion.removeEventListener("change", refresh);
    };
  }, [running]);
  useEffect(() => {
    redraw.current?.();
  }, [draw]);
  return ref;
}
