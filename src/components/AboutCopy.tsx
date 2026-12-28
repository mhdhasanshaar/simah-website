import { useLayoutEffect, useRef, useState } from 'react';

// Only stretch reviewed joins in this copy. Never insert inside a mark or a lam-alef.
const joins = new Map(
  'نـرى العـلامـة لنـصنـع يمـيّزهـا نبـدأ بفـهم عمـلك والنـاس الذيـن تـريد الوصـول إليهـم نـدرس السـوق ونحـدّد يجعـلهم يخـتارون علامـتك ثـم نبـني هويـتها ونخـطّط حمـلاتها وننـتج محتـواها نتـابع النتـائج معـك لنعـرف يسـتحق نطـوّره'
    .split(' ').map(word => [word.replaceAll('ـ', ''), word])
);

function stretch(text: string, target: number, measure: (s: string) => number, title: boolean) {
  const words = text.split(' ');
  const slots: [number, number][] = [];
  words.forEach((word, i) => {
    const pattern = joins.get(word.replace(/[.،]+$/, ''));
    if (!pattern) return;
    let offset = 0;
    for (const char of pattern) {
      if (char === 'ـ') slots.push([i, offset]);
      else offset++;
    }
  });
  // Alternate ends so that a short remainder does not collect on one side.
  const order = slots.map((_, i) => slots[i % 2 ? slots.length - 1 - (i >> 1) : i >> 1]);
  const counts = new Map<string, number>();
  let result = text;
  for (let pass = 0; pass < (title ? 1 : 2); pass++) {
    for (const [i, offset] of order) {
      if (title && counts.size >= 2) return result;
      const previous = words[i];
      const at = offset + slots.filter(([n,k]) => n === i && k < offset)
        .reduce((sum, [,k]) => sum + (counts.get(i + ":" + k) ?? 0), 0);
      words[i] = previous.slice(0,at) + 'ـ' + previous.slice(at);
      const candidate = words.join(' ');
      if (measure(candidate) > target) words[i] = previous;
      else {
        result = candidate;
        counts.set(i + ":" + offset, pass + 1);
      }
    }
  }
  return result;
}

function balance(text: string, width: number, measure: (s: string) => number) {
  const words = text.split(' ');
  const widths = words.map(measure);
  const gap = (measure('س س س س س س س س س س') - 10 * measure('س')) / 9;
  const costs = Array(words.length + 1).fill(Infinity);
  const next = Array(words.length);
  costs[words.length] = 0;
  for (let i = words.length - 1; i >= 0; i--) {
    let used = 0;
    for (let j = i; j < words.length; j++) {
      used += widths[j] + (j === i ? 0 : gap);
      if (used > width && j > i) break;
      // Fill the card above the disciplines. Let the final line end naturally,
      // but avoid leaving a couple of words on their own.
      const lastLine = j === words.length - 1;
      const slack = lastLine ? Math.max(0, width * 0.49 - used) : width - used;
      const cost = costs[j+1] + slack ** 2 + width ** 2;
      if (cost < costs[i]) { costs[i] = cost; next[i] = j+1; }
    }
  }
  const lines = [];
  for (let i = 0; i < words.length; i = next[i]) lines.push(words.slice(i,next[i]).join(' '));
  return lines;
}

export function AboutCopy({text, title = false}: {text: string; title?: boolean}) {
  const Tag = title ? 'h2' : 'p';
  const root = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const [lines,setLines] = useState([text]);
  useLayoutEffect(() => {
    const el = root.current!;
    // Balancing and stretching try dozens of Arabic joins. Shape them in the
    // same font without rewriting a DOM node and forcing layout for each one.
    const canvas = document.createElement('canvas').getContext('2d');
    if (!canvas) return;
    canvas.direction = 'rtl';
    const measure = (str: string) => canvas.measureText(str).width;
    let last = 0;
    const layout = () => {
      const width = el.clientWidth;
      if (!el.isConnected || !width || width === last) return;
      last = width;
      const style = getComputedStyle(el);
      canvas.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
      const parts = title ? text.replace('.. ', '..\n').split('\n') : balance(text,width - 3,measure);
      const target = title ? Math.min(width - 2, Math.max(...parts.map(measure))) : width - 4;
      const output = parts.map((line, i) =>
        !title && i === parts.length - 1 ? line : stretch(line, target, measure, title)
      );
      setLines(output);
    };
    const observer = new ResizeObserver(layout);
    observer.observe(el);
    layout();
    if (document.fonts.status === 'loading') {
      document.fonts.ready.then(() => { if (el.isConnected) { last = 0; layout(); } });
    }
    return () => observer.disconnect();
  },[text,title]);
  return (
    <Tag ref={root} dir="rtl" data-reveal={title ? 'headline' : 'body'}
      className={title ? 'ar-heading simah-card-title mt-5 text-[#f5f2f4]' : 'ar-body mt-5 text-[0.96875rem] text-[#D4D4D8] sm:text-base'}
      style={{wordSpacing:'normal', fontSize:title ? 'clamp(1.4375rem, 10cqi, 3.0625rem)' : undefined}}>
      <span className="sr-only select-none">{text}</span>
      <span aria-hidden="true">
        {lines.map((line,i) => <span key={i} style={{display:'block'}}>
          {title && i === 0 ? <><span className="simah-accent text-[#e7c787]">{line.split(' ')[0]}</span>{line.slice(line.indexOf(' '))}</> : line}
        </span>)}
      </span>
    </Tag>
  );
}
