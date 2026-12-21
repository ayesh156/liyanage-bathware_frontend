import React, { useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { resetDemoState } from '../demo/mockApi';

/**
 * Compact single-line demo banner fixed at the top of the viewport.
 * Measures its height via ResizeObserver into `--demo-banner-height` on
 * `document.documentElement` so layouts offset cleanly without overlap.
 */
export const DemoBanner: React.FC = () => {
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (import.meta.env.VITE_DEMO_MODE !== 'true') return;
    const el = bannerRef.current;
    if (!el) return;

    const updateHeight = () => {
      const h = el.getBoundingClientRect().height;
      document.documentElement.style.setProperty('--demo-banner-height', `${Math.ceil(h)}px`);
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(el);

    return () => {
      observer.disconnect();
      document.documentElement.style.setProperty('--demo-banner-height', '0px');
    };
  }, []);

  if (import.meta.env.VITE_DEMO_MODE !== 'true') {
    return null;
  }

  const handleResetDemo = () => {
    resetDemoState();
    window.location.reload();
  };

  return (
    <div
      ref={bannerRef}
      className="fixed top-0 left-0 right-0 z-[90] min-h-[38px] py-1.5 px-3 flex items-center justify-between gap-2 whitespace-nowrap bg-slate-950/95 border-b border-cyan-500/30 text-slate-100 backdrop-blur-md print:hidden"
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-cyan-500/15 text-cyan-300 border border-cyan-400/40 shadow-[0_0_10px_rgba(34,211,238,0.25)] flex-shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          LIVE DEMO
        </span>
        <span className="text-xs font-medium text-slate-200 truncate">
          AquaCraft Bathware POS — Live Demo by Nebula Infinite
        </span>
      </div>

      <button
        type="button"
        onClick={handleResetDemo}
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-cyan-200 border border-slate-700 hover:border-cyan-500/40 transition-colors flex-shrink-0"
      >
        <RotateCcw className="w-3 h-3" />
        Reset Demo
      </button>
    </div>
  );
};
