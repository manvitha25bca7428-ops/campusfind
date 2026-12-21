import React, { useEffect, useRef, useState } from 'react';
import {
  Backpack,
  CreditCard,
  Headphones,
  KeyRound,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { CategoryId } from '../../types';

interface Hero3DSceneProps {
  onSelectCategory: (category: CategoryId) => void;
}

/**
 * Lightweight, hardware-accelerated 3D floating hero showcase.
 * Responds smoothly to mouse/touch parallax on desktop/tablet, with a crisp
 * low-overhead static card layout on small mobile screens or reduced motion.
 */
export function Hero3DScene({ onSelectCategory }: Hero3DSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSmall = window.matchMedia('(max-width: 639px)').matches;
    if (prefersReduced || isSmall) return;

    const tick = () => {
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * 0.08;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * 0.08;
      setTilt({ x: currentRef.current.x, y: currentRef.current.y });
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    targetRef.current = { x: nx * 16, y: ny * -14 };
  };

  const handlePointerLeave = () => {
    targetRef.current = { x: 0, y: 0 };
  };

  const stageTransform = `perspective(1200px) rotateX(${(17 + tilt.y).toFixed(2)}deg) rotateY(${(-13 + tilt.x).toFixed(2)}deg)`;

  return (
    <div className="relative mx-auto w-full max-w-[520px]">
      {/* Compact lightweight fallback on very small phones */}
      <div className="grid grid-cols-2 gap-3 sm:hidden">
        {[
          { id: 'id-cards' as CategoryId, label: 'Campus IDs', sub: 'Privacy masked', icon: <CreditCard className="h-5 w-5" />, tone: 'bg-indigo-600 text-white' },
          { id: 'keys' as CategoryId, label: 'Keys & Fobs', sub: 'Student Union', icon: <KeyRound className="h-5 w-5" />, tone: 'bg-amber-500 text-white' },
          { id: 'electronics' as CategoryId, label: 'Electronics', sub: 'Earbuds & Tech', icon: <Headphones className="h-5 w-5" />, tone: 'bg-blue-600 text-white' },
          { id: 'bags' as CategoryId, label: 'Backpacks', sub: 'Safe desk held', icon: <Backpack className="h-5 w-5" />, tone: 'bg-emerald-600 text-white' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectCategory(item.id)}
            className="glass-card flex items-center gap-3 rounded-2xl border border-slate-200/80 p-3.5 text-left shadow-soft dark:border-slate-700/80"
          >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${item.tone}`}>
              {item.icon}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold text-slate-900 dark:text-white">{item.label}</span>
              <span className="block truncate text-[10px] text-slate-500 dark:text-slate-400">{item.sub}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Full Interactive 3D Floating Stage on tablet & desktop */}
      <div
        ref={containerRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative hidden h-[400px] w-full select-none items-center justify-center sm:flex lg:h-[430px]"
        aria-label="Interactive 3D campus items showcase"
      >
        {/* Ambient soft glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-indigo-300/50 via-emerald-200/45 to-amber-200/40 blur-3xl animate-pulse-soft dark:from-indigo-600/30 dark:via-emerald-600/20 dark:to-amber-500/15"
        />

        <div
          className="preserve-3d relative h-[320px] w-[390px] will-change-transform"
          style={{ transform: stageTransform }}
        >
          {/* Base Campus Quad Plate */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[34px] border border-indigo-200/70 bg-gradient-to-br from-white/95 via-indigo-50/80 to-emerald-50/75 shadow-3d dark:border-indigo-700/50 dark:from-slate-900/95 dark:via-indigo-950/75 dark:to-slate-900/90"
            style={{ transform: 'translateZ(-18px)' }}
          >
            <div className="iso-grid h-full w-full rounded-[34px] opacity-85" />
            <div className="absolute left-1/2 top-0 h-full w-10 -translate-x-1/2 bg-white/55 dark:bg-slate-800/40" />
            <div className="absolute left-0 top-1/2 h-10 w-full -translate-y-1/2 bg-white/55 dark:bg-slate-800/40" />
            <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-emerald-200/80 bg-emerald-100/55 dark:border-emerald-700/50 dark:bg-emerald-950/40" />
            <div className="absolute -bottom-3 left-3 right-3 h-3 rounded-b-[24px] bg-gradient-to-r from-indigo-200/80 via-blue-200/80 to-emerald-200/80 dark:from-indigo-900/80 dark:via-slate-800/80 dark:to-emerald-900/80" />
          </div>

          {/* Center Floating Map Pin Beacon */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ transform: 'translate(-50%, -58%) translateZ(78px)' }}
          >
            <div className="animate-float-slow flex flex-col items-center">
              <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-white/80 bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-3d dark:border-indigo-400/30">
                <MapPin className="h-10 w-10" strokeWidth={2.2} />
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900">
                  <span className="h-2 w-2 rounded-full bg-white" />
                </span>
              </div>
              <div className="mt-2 h-3 w-12 rounded-full bg-indigo-900/20 blur-sm dark:bg-indigo-400/25" />
            </div>
          </div>

          {/* Floating Student ID Card */}
          <button
            type="button"
            onClick={() => onSelectCategory('id-cards')}
            style={{ transform: 'translateZ(62px) rotateZ(-8deg)' }}
            className="group id-holo absolute -left-6 top-6 w-[172px] rounded-2xl border border-white/90 p-3 text-left shadow-card transition duration-300 hover:scale-105 focus:scale-105 dark:border-slate-600/60 animate-float-med"
            aria-label="Browse lost and found ID cards and wallets"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
                <CreditCard className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-indigo-700 dark:bg-indigo-900/70 dark:text-indigo-200">
                Private
              </span>
            </div>
            <p className="mt-2.5 text-xs font-bold text-slate-900 dark:text-white">Campus ID Card</p>
            <div className="mt-1.5 space-y-1">
              <div className="h-1.5 w-3/4 rounded-full bg-slate-300/80 dark:bg-slate-600" />
              <div className="h-1.5 w-1/2 rounded-full bg-indigo-300/80 dark:bg-indigo-500/70" />
            </div>
            <span className="mt-2 block text-[10px] font-semibold text-indigo-700 group-hover:underline dark:text-indigo-300">
              Browse IDs →
            </span>
          </button>

          {/* Floating Keys Card */}
          <button
            type="button"
            onClick={() => onSelectCategory('keys')}
            style={{ transform: 'translateZ(54px) rotateZ(7deg)' }}
            className="group absolute -right-7 top-3 w-[154px] rounded-2xl border border-amber-200/90 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-3 text-left shadow-card transition duration-300 hover:scale-105 focus:scale-105 dark:border-amber-800/60 dark:from-amber-950/70 dark:via-slate-900 dark:to-orange-950/60 animate-float-fast"
            aria-label="Browse lost and found keys"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-2 text-xs font-bold text-slate-900 dark:text-white">Keys &amp; Fobs</p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Student Union Zone</p>
            <span className="mt-1.5 block text-[10px] font-semibold text-amber-700 group-hover:underline dark:text-amber-300">
              View keys →
            </span>
          </button>

          {/* Floating Headphones / Electronics */}
          <button
            type="button"
            onClick={() => onSelectCategory('electronics')}
            style={{ transform: 'translateZ(46px) rotateZ(-4deg)' }}
            className="group glass-card absolute -bottom-5 -left-4 flex items-center gap-2.5 rounded-2xl border border-indigo-200/80 px-3.5 py-2.5 text-left shadow-card transition duration-300 hover:scale-105 focus:scale-105 dark:border-indigo-700/60 animate-float-slow"
            aria-label="Browse lost and found electronics"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Headphones className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">Headphones</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">Earbuds &amp; Tech</p>
            </div>
          </button>

          {/* Floating Backpacks Chip */}
          <button
            type="button"
            onClick={() => onSelectCategory('bags')}
            style={{ transform: 'translateZ(68px) rotateZ(5deg)' }}
            className="group glass-card absolute -bottom-6 -right-5 flex items-center gap-2.5 rounded-2xl border border-emerald-200/90 px-3.5 py-2.5 text-left shadow-card transition duration-300 hover:scale-105 focus:scale-105 dark:border-emerald-700/60 animate-float-med"
            aria-label="Browse lost and found bags and backpacks"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Backpack className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">Backpacks</p>
              <p className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400">Safe Desk Held</p>
            </div>
          </button>

          {/* Verified Safe Return Badge */}
          <div
            aria-hidden="true"
            style={{ transform: 'translateZ(96px)' }}
            className="glass-card absolute -top-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200 px-3 py-1.5 text-[11px] font-semibold text-emerald-800 shadow-lg dark:border-emerald-700/70 dark:text-emerald-300"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            4-Digit Safe Handover Verified
          </div>
        </div>
      </div>
    </div>
  );
}
