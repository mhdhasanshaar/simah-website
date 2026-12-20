interface BottomProgressiveBlurProps {
  /** Suppressed when a fullscreen project presentation or video modal is open */
  isHidden?: boolean;
  compact?: boolean;
}

// Adapted from React Bits Gradual Blur (https://reactbits.dev/animations/gradual-blur).
// Blur variances add, so each layer supplies only the increase in variance.
function makeLayers(count: number, strength: number) {
  const level = (step:number) => strength * (step/count) ** 2;
  return Array.from({length:count}, (_,i)=>{
    const radius = Math.sqrt(level(i+1)**2 - level(i)**2);
    const filter = `blur(${radius.toFixed(2)}px)`;
    const mask = `linear-gradient(to bottom,transparent ${100*i/count}%,black ${100*(i+1)/count}%)`;
    return <span key={i} style={{
      backdropFilter:filter, WebkitBackdropFilter:filter,
      maskImage:mask, WebkitMaskImage:mask,
    }}/>;
  });
}
const desktop = makeLayers(5,16);
const mobile = makeLayers(3,9);

export function BottomProgressiveBlur({
  isHidden = false,
  compact = false,
}: BottomProgressiveBlurProps) {
  return (
    <div
      data-testid="bottom-progressive-blur"
      data-hidden={isHidden ? 'true' : 'false'}
      aria-hidden="true"
      data-compact={compact}
      className="simah-bottom-progressive-blur"
    >
      <div className="blur-wide">{desktop}</div>
      <div className="blur-small">{mobile}</div>
    </div>
  );
}
