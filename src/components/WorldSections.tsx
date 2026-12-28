import { Children, startTransition, useEffect, useMemo, useState, type ReactNode } from 'react';

// A world starts with a full-height hero. Commit the sections below it in
// reading order between paints, without moving anything already on screen.
// A different world remounts this boundary and cancels the previous work.
export function WorldSections({preparing, finish, children}: {
  preparing: boolean;
  finish: () => void;
  children: ReactNode;
}) {
  const [shown, setShown] = useState(0);
  const sections = useMemo(() => Children.toArray(children), [children]);
  const count = sections.length;
  useEffect(() => {
    if (!preparing) return;
    const frame = requestAnimationFrame(() => {
      startTransition(() => {
        if (shown >= count) finish();
        else setShown(shown + 1);
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [preparing, finish, shown, count]);

  return preparing ? sections.slice(0, shown) : sections;
}
