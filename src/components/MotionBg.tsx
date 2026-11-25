'use client';

import React, { useEffect, useRef } from 'react';

type P = { x: number; y: number; vx: number; vy: number; r: number; a: number };

export const MotionBg: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0;
    const mouse = { x: -9999, y: -9999 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let ps: P[] = [];

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(46, Math.max(18, (w * h) / 32000)));
      ps = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25, vy: -0.15 - Math.random() * 0.35,
        r: 2 + Math.random() * 6, a: 0.25 + Math.random() * 0.4,
      }));
    };
    const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const leave = () => { mouse.x = -9999; mouse.y = -9999; };

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 140 * 140) {
          const d = Math.sqrt(d2) || 1;
          const f = (140 - d) / 140;
          p.vx += (dx / d) * f * 0.9;
          p.vy += (dy / d) * f * 0.9;
        }
        p.vx *= 0.96; p.vy = p.vy * 0.97 + -0.012;
        p.x += p.vx; p.y += p.vy;
        if (p.y < -20) { p.y = h + 20; p.x = Math.random() * w; }
        if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
        const g = ctx.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(255,255,255,${p.a})`);
        g.addColorStop(0.5, `rgba(94,234,212,${p.a * 0.5})`);
        g.addColorStop(1, 'rgba(34,211,238,0.05)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(165,243,252,${p.a * 0.6})`;
        ctx.lineWidth = 1; ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', move, { passive: true });
    window.addEventListener('pointerup', leave);
    document.addEventListener('mouseleave', leave);
    if (reduce) frame(), cancelAnimationFrame(raf); else frame();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', move);
      window.removeEventListener('pointerup', leave);
      document.removeEventListener('mouseleave', leave);
    };
  }, []);

  return (
    <>
      <div aria-hidden className="aurora no-print">
        <span className="aurora-blob a1" />
        <span className="aurora-blob a2" />
        <span className="aurora-blob a3" />
      </div>
      <canvas ref={ref} aria-hidden className="motion-canvas no-print" />
    </>
  );
};
