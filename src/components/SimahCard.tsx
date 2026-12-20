import type { MouseEvent, ReactNode } from 'react';
import '../styles/simah-card.css';

interface SimahCardProps {
  children: ReactNode;
  className?: string;
  tilt?: number;
  active?: boolean;
}

export function SimahCard({ children, className = '', tilt = 4, active = false }: SimahCardProps) {
  function trackPointer(event: MouseEvent<HTMLDivElement>) {
    const panel = event.currentTarget;
    if (panel.matches(':focus-within') ||
        !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

    const bounds = panel.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    panel.style.setProperty('--tilt-x', `${(0.5 - y) * tilt * 1.75}deg`);
    panel.style.setProperty('--tilt-y', `${(x - 0.5) * tilt * 2}deg`);
    panel.style.setProperty('--shine-x', `${x * 100}%`);
    panel.style.setProperty('--shine-y', `${y * 100}%`);
  }

  return (
    <div className={`simah-card ${className}`} data-active={active} onMouseMove={trackPointer}>
      {children}
    </div>
  );
}
