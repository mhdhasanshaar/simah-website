const methodCurve = 'M100 0 C100 68 0 32 0 100';

export function MethodArc({ complete }: { complete: boolean }) {
  return (
    <svg className="method-arc" data-complete={complete} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" fill="none">
      <path d={methodCurve} stroke="#d794c166" />
      <path d={methodCurve} stroke="#f6cf78be"/>
    </svg>
  );
}
