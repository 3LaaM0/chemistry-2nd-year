'use client';

import React, { useEffect, useRef } from 'react';

interface Atom { x: number; y: number; vx: number; vy: number; el: 'C' | 'H' | 'O' | 'N'; r: number }
const STYLE: Record<Atom['el'], { fill: string; text: string; r: number }> = {
  C: { fill: '#0f766e', text: '#ffffff', r: 20 },
  O: { fill: '#b45309', text: '#ffffff', r: 18 },
  N: { fill: '#475569', text: '#ffffff', r: 18 },
  H: { fill: '#e2e8f0', text: '#0f172a', r: 12 },
};
const ORDER: Atom['el'][] = ['C', 'O', 'N', 'H'];

// A small interactive molecule: drag atoms, tap empty space to add one (max 16), double-tap an atom to remove it.
export const MoleculeHero: React.FC<{ hint: string; dark: boolean }> = ({ hint, dark }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const darkRef = useRef(dark);
  darkRef.current = dark;

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, next = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let atoms: Atom[] = [];
    let bonds: [number, number][] = [];
    let drag = -1;
    let lastTap = { t: 0, i: -1 };

    const mk = (el: Atom['el'], x: number, y: number): Atom => ({ x, y, vx: 0, vy: 0, el, r: STYLE[el].r });
    const seed = () => {
      const sm = w < 560; const cx = sm ? w * 0.5 : w * 0.62, cy = sm ? h * 0.66 : h * 0.5, s = sm ? Math.min(w, h) / 6.5 : Math.min(w, 420) / 6;
      atoms = [mk('C', cx, cy), mk('C', cx + s, cy - s * 0.3), mk('C', cx - s, cy - s * 0.4), mk('O', cx + s * 1.9, cy + s * 0.1), mk('H', cx - s * 1.8, cy - s * 0.9), mk('H', cx - s * 1.7, cy + s * 0.5), mk('N', cx + s * 0.2, cy + s * 1.1), mk('H', cx + s * 0.9, cy + s * 1.7), mk('H', cx - s * 0.5, cy + s * 1.8)];
      bonds = [[0, 1], [0, 2], [1, 3], [2, 4], [2, 5], [0, 6], [6, 7], [6, 8]];
      next = 0;
    };
    const resize = () => {
      const p = canvas.parentElement!;
      w = p.clientWidth; h = p.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!atoms.length) seed();
    };
    const L = w < 560 ? 46 : 62;
    const step = () => {
      for (const [a, b] of bonds) {
        const A = atoms[a], B = atoms[b];
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1;
        const f = (d - L) * 0.02, fx = (dx / d) * f, fy = (dy / d) * f;
        A.vx += fx; A.vy += fy; B.vx -= fx; B.vy -= fy;
      }
      for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++) {
        const A = atoms[i], B = atoms[j];
        const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1;
        const min = A.r + B.r + 14;
        if (d < min) { const f = (min - d) * 0.03; A.vx -= (dx / d) * f; A.vy -= (dy / d) * f; B.vx += (dx / d) * f; B.vy += (dy / d) * f; }
      }
      atoms.forEach((a, i) => {
        if (i === drag) { a.vx = 0; a.vy = 0; return; }
        a.vx *= 0.9; a.vy *= 0.9;
        a.x += a.vx; a.y += a.vy;
        a.x = Math.max(a.r, Math.min(w - a.r, a.x)); a.y = Math.max(a.r, Math.min(h - a.r, a.y));
      });
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineCap = 'round';
      ctx.strokeStyle = darkRef.current ? '#64748b' : '#94a3b8'; ctx.lineWidth = 4;
      for (const [a, b] of bonds) { ctx.beginPath(); ctx.moveTo(atoms[a].x, atoms[a].y); ctx.lineTo(atoms[b].x, atoms[b].y); ctx.stroke(); }
      ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const a of atoms) {
        const s = STYLE[a.el];
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fillStyle = s.fill; ctx.fill();
        ctx.fillStyle = s.text; ctx.fillText(a.el, a.x, a.y + 1);
      }
    };
    const loop = () => { step(); draw(); raf = requestAnimationFrame(loop); };

    const pos = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const hit = (x: number, y: number) => atoms.findIndex((a) => Math.hypot(a.x - x, a.y - y) <= a.r + 6);
    const down = (e: PointerEvent) => {
      const p = pos(e); const i = hit(p.x, p.y);
      if (i >= 0) {
        const now = Date.now();
        if (lastTap.i === i && now - lastTap.t < 350 && atoms.length > 3) {
          atoms.splice(i, 1); bonds = bonds.filter(([a, b]) => a !== i && b !== i).map(([a, b]) => [a > i ? a - 1 : a, b > i ? b - 1 : b] as [number, number]); lastTap = { t: 0, i: -1 }; return;
        }
        lastTap = { t: now, i }; drag = i; canvas.setPointerCapture(e.pointerId);
      } else if (atoms.length < 16) {
        const el = ORDER[next++ % ORDER.length];
        let near = 0, best = 1e9; atoms.forEach((a, k) => { const d = Math.hypot(a.x - p.x, a.y - p.y); if (d < best) { best = d; near = k; } });
        atoms.push(mk(el, p.x, p.y)); bonds.push([near, atoms.length - 1]);
      }
    };
    const move = (e: PointerEvent) => { if (drag >= 0) { const p = pos(e); atoms[drag].x = p.x; atoms[drag].y = p.y; } };
    const up = () => { drag = -1; };
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement!);
    resize();
    if (reduce) { for (let i = 0; i < 60; i++) step(); draw(); canvas.addEventListener('pointermove', () => { step(); draw(); }); }
    else loop();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); };
  }, []);

  return (
    <>
      <canvas ref={ref} className="absolute inset-0 touch-none cursor-grab active:cursor-grabbing" aria-label="molecule" />
      <span className="absolute bottom-2 end-3 hidden sm:block text-[11px] font-semibold text-slate-500 dark:text-slate-400 pointer-events-none select-none">{hint}</span>
    </>
  );
};
