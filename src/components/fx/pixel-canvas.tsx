"use client";

import { useEffect, useRef } from "react";
import { clearFrame, composite, createFrame } from "@/lib/pixelfx/core/index.js";
import { cn } from "@/lib/utils";

export type PixelFrame = ReturnType<typeof createFrame>;

/**
 * A pixel-art effect (pixelfx) drawn on a canvas `scale` CSS pixels per art pixel, crisp
 * (image-rendering: pixelated). The canvas fills its box: the frame is as wide as the box allows,
 * `height` art pixels tall unless `fill` makes it follow the box's height too.
 * `draw(frame, t, w, h)` paints one frame at time t (seconds). It runs at `fps` only while the canvas
 * is on screen and the tab is visible; with reduced motion it paints a single still frame.
 */
export function PixelCanvas({
  draw,
  scale = 3,
  height,
  fps = 30,
  still = 2,
  className,
  deps = [],
}: {
  draw: (frame: PixelFrame, t: number, w: number, h: number) => void;
  scale?: number;
  height?: number;
  fps?: number;
  /** the time of the still frame shown with reduced motion */
  still?: number;
  className?: string;
  deps?: unknown[];
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame: PixelFrame | null = null;
    let img: ImageData | null = null;
    let raf = 0;
    let visible = false;
    let last = 0;
    const t0 = performance.now();

    const paint = (t: number) => {
      if (!frame || !img) return;
      clearFrame(frame);
      drawRef.current(frame, t, frame.w, frame.h);
      composite(frame, img.data, null);
      ctx.putImageData(img, 0, 0);
    };
    const size = () => {
      const box = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.ceil(box.width / scale));
      const h = Math.max(1, height ?? Math.ceil(box.height / scale));
      if (frame && frame.w === w && frame.h === h) return;
      frame = createFrame(w, h);
      img = new ImageData(w, h);
      canvas.width = w;
      canvas.height = h;
      paint(reduce ? still : (performance.now() - t0) / 1000);
    };
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 1000 / fps - 2) return;
      last = now;
      paint((now - t0) / 1000);
    };
    const start = () => {
      if (!reduce && visible && !raf) raf = requestAnimationFrame(loop);
    };

    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    io.observe(canvas);
    const onVis = () => start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scale, height, fps, still, ...deps]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none block w-full [image-rendering:pixelated]", className)}
      style={height ? { height: height * scale } : undefined}
    />
  );
}
