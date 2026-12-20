import { memo } from 'react';

const starColors = ['#f6cf78', '#d794c1', '#fff', '#bc49b0'];
// Keep the same eight groups of five stars across both sections.
const starGroups = [
  [9, 11], [85, 8], [19, 26], [80, 41], [13, 56], [84, 70], [20, 85], [91, 93],
] as const;

export const SectionStars = memo(function SectionStars({ layout }: { layout: 'numbers' | 'stories' }) {
  return (
    <div className="section-stars" data-layout={layout} aria-hidden="true">
      {starGroups.flatMap(([x, y], group) =>
        [0, 1, 2, 3, 4].map(i => {
          const n = group * 5 + i;
          const size = i === 0 ? 17 + group % 3 * 3 : 5 + (n * 7) % 8;
          return (
            <svg
              key={n}
              viewBox="0 0 32 32"
              width={size}
              height={size}
              fill="currentColor"
              style={{
                left: `${i === 0 ? x : 3 + (n * 37) % 94}%`,
                top: `${i === 0 ? y : y + ((n * 13) % 11 - 5)}%`,
                color: starColors[n % starColors.length],
                animationDelay: `-${(n * 1.37) % 6}s`,
                animationDuration: `${4 + (n % 7) * 0.55}s`,
              }}
            >
              <path d="M16 0 C17.8 12.6 19.4 14 32 16 C19.4 18 17.8 19.4 16 32 C14.2 19.4 12.6 18 0 16 C12.6 14 14.2 12.6 16 0Z" />
            </svg>
          );
        }),
      )}
    </div>
  );
});
