export function SectionLabel({index, label}: {index: string; label: string}) {
  return (
    <div data-reveal="kicker" className="inline-flex items-center gap-3 text-xs font-medium text-[#d8a234]">
      <bdi dir="ltr" className="latin-meta font-display tracking-[0.18em] tabular-nums">{index}</bdi>
      <span aria-hidden="true" data-reveal-line className="h-px w-8 bg-[#d8a234]/45" />
      <span className="ar-meta">{label}</span>
    </div>
  );
}
