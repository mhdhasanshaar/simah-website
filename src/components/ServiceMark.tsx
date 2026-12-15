import { ServiceCrestVariant } from '../config/servicesCatalog';

const marks: Partial<Record<ServiceCrestVariant, string>> = {
  compass: 'M16 3a13 13 0 1 1 0 26 13 13 0 1 1 0-26ZM10 22l3-9 9-3-3 9Z M13 13l6 6',
  monolith: 'M16 2 29 15 16 28 3 15Z M8 20 21 7 M12 24 25 11 M16 2v8 M16 20v8',
  signal: 'M3 16 10 9l7 7-7 7Z M16 8q9 8 0 16 M21 4q14 12 0 24',
  pulse: 'M2 25h28 M5 20l8-8 5 5L28 7 M20 7h8v8 M5 24v-1 M13 24v-6 M21 24v-4',
  cinema: 'M4 10V5h7 M21 5h7v5 M28 22v5h-7 M11 27H4v-5 M12 9l11 7-11 7Z',
  grid: 'M3 5h26v22H3Z M3 11h26 M12 11v16 M7 8h1 M17 19l3-3 3 3-3 3Z',
  beacon: 'M16 25C13 21 6 15 6 11a10 10 0 0 1 20 0c0 4-7 10-10 14Z M12 11l4-4 4 4-4 4Z M9 23c-12 5 2 7 7 7s19-2 7-7',
};

export function ServiceMark({ variant }: { variant: ServiceCrestVariant }) {
  return (
    <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none"
      stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <path d={marks[variant] ?? 'M16 3 29 16 16 29 3 16Z M16 10 22 16 16 22 10 16Z'}/>
    </svg>
  );
}
