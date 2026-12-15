interface BottomProgressiveBlurProps {
  /** Suppressed when a fullscreen project presentation or video modal is open */
  isHidden?: boolean;
}

/**
 * Persistent bottom viewport progressive blur & neutral obsidian fade.
 * Uses staggered gradient-masked backdrop-filter strata so scrolling copy and
 * 3D geometry dissolve seamlessly without any visible top border seam.
 */
export function BottomProgressiveBlur({
  isHidden = false,
}: BottomProgressiveBlurProps) {
  return (
    <div
      data-testid="bottom-progressive-blur"
      data-hidden={isHidden ? 'true' : 'false'}
      aria-hidden="true"
      style={{ transform: 'translateZ(0)' }}
      className={`simah-bottom-progressive-blur pointer-events-none fixed inset-x-0 bottom-0 z-[45] select-none transition-opacity duration-200 ${
        isHidden ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="simah-blur-obsidian-fade" />
    </div>
  );
}
