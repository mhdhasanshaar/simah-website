import { useState, useRef, useEffect, type ReactNode } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { LucideIcon } from 'lucide-react';
import { SimahCard } from './SimahCard';
import { MethodArc } from './MethodArc';

export function MethodCard({active, icon: Icon, title, description, number, children}: {
  active: boolean;
  icon: LucideIcon;
  title: string;
  description: string;
  number: ReactNode;
  children?: ReactNode;
}) {
  return (
    <SimahCard active={active} className="method-card" tilt={2}>
      {number}
      <div className="simah-card-heading">
        <h3 className="ar-subheading simah-card-title">
          <Icon aria-hidden="true" size="1em" strokeWidth={1.6}/>
          {title}
        </h3>
        <p className="ar-body">{description}</p>
        {children}
      </div>
    </SimahCard>
  );
}

export function MethodSteps({steps}: {
  steps: readonly (readonly [LucideIcon, string, string])[];
}) {
  const list = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? current;

  useEffect(() => {
    const update = (trigger: ScrollTrigger) => {
      setCurrent(Math.min(steps.length - 1, Math.floor(trigger.progress * steps.length)));
    };
    const trigger = ScrollTrigger.create({
      trigger: list.current,
      scroller: list.current?.closest<HTMLElement>('[data-active-view]') ?? undefined,
      start: 'top 52%',
      end: 'bottom 52%',
      onRefresh: update,
      onUpdate: update,
    });
    return () => trigger.kill();
  }, [steps.length]);

  return (
      <ol className="method-list" ref={list} role="list">
        {steps.map(([Icon, title, text], index) => (
          <li key={title}>
            {index < steps.length - 1 && <MethodArc complete={index < active} />}
            <div className="method-step"
              onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(index); }}
              onPointerLeave={() => setHovered(null)}>
              <div data-reveal="surface">
                <MethodCard active={index === active} icon={Icon} title={title} description={text}
                  number={<bdi dir="ltr" aria-hidden="true" className="font-display tabular-nums">{String(index + 1).padStart(2, '0')}</bdi>}
                />
              </div>
            </div>
          </li>
        ))}
      </ol>
  );
}
