import { ServiceCrestVariant } from '../config/servicesCatalog';

interface ServiceCoverCrestProps {
  variant: ServiceCrestVariant;
  accentHex: string;
}

/**
 * Minimal architectural SVG blueprint crest tailored per service pillar and
 * integrated lightly into the dark luxury cover header of each service page.
 */
export function ServiceCoverCrest({
  variant,
  accentHex,
}: ServiceCoverCrestProps) {
  return (
    <svg
      viewBox="0 0 280 280"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none h-full w-full"
    >
      {/* Outer precision architectural reticle */}
      <circle
        cx="140"
        cy="140"
        r="124"
        stroke="#dfdcdd"
        strokeOpacity="0.14"
        strokeWidth="1"
        strokeDasharray="3 7"
      />
      <circle
        cx="140"
        cy="140"
        r="92"
        stroke={accentHex}
        strokeOpacity="0.38"
        strokeWidth="1.2"
      />
      <line
        x1="140"
        y1="8"
        x2="140"
        y2="34"
        stroke={accentHex}
        strokeOpacity="0.5"
        strokeWidth="1.2"
      />
      <line
        x1="140"
        y1="246"
        x2="140"
        y2="272"
        stroke={accentHex}
        strokeOpacity="0.5"
        strokeWidth="1.2"
      />

      {variant === 'compass' && (
        <>
          <polygon
            points="140,48 164,140 140,232 116,140"
            stroke="#f6cf78"
            strokeOpacity="0.65"
            strokeWidth="1.4"
          />
          <polygon
            points="48,140 140,116 232,140 140,164"
            stroke="#dfdcdd"
            strokeOpacity="0.3"
            strokeWidth="1"
          />
          <circle cx="140" cy="140" r="9" fill={accentHex} fillOpacity="0.7" />
        </>
      )}

      {variant === 'monolith' && (
        <>
          <polygon
            points="140,52 214,96 214,184 140,228 66,184 66,96"
            stroke="#f6cf78"
            strokeOpacity="0.62"
            strokeWidth="1.4"
          />
          <polygon
            points="140,84 186,112 186,168 140,196 94,168 94,112"
            stroke={accentHex}
            strokeOpacity="0.75"
            strokeWidth="1.5"
          />
          <line x1="140" y1="52" x2="140" y2="228" stroke="#dfdcdd" strokeOpacity="0.22" />
        </>
      )}

      {(variant === 'signal' || variant === 'pulse') && (
        <>
          <path
            d="M78 184 A82 82 0 0 1 202 96"
            stroke="#f6cf78"
            strokeOpacity="0.62"
            strokeWidth="1.4"
          />
          <path
            d="M98 198 A60 60 0 0 1 188 112"
            stroke={accentHex}
            strokeOpacity="0.75"
            strokeWidth="1.5"
          />
          <circle cx="140" cy="140" r="24" stroke="#dfdcdd" strokeOpacity="0.4" strokeWidth="1.2" />
          <circle cx="140" cy="140" r="7" fill="#f6cf78" fillOpacity="0.85" />
        </>
      )}

      {(variant === 'cinema' || variant === 'studio-live') && (
        <>
          <rect
            x="64"
            y="84"
            width="152"
            height="112"
            stroke="#f6cf78"
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />
          <polygon
            points="124,114 172,140 124,166"
            stroke={accentHex}
            strokeOpacity="0.85"
            strokeWidth="1.6"
          />
        </>
      )}

      {variant === 'grid' && (
        <>
          <rect x="68" y="68" width="144" height="144" stroke="#dfdcdd" strokeOpacity="0.26" />
          <line x1="116" y1="68" x2="116" y2="212" stroke={accentHex} strokeOpacity="0.55" />
          <line x1="164" y1="68" x2="164" y2="212" stroke={accentHex} strokeOpacity="0.55" />
          <line x1="68" y1="116" x2="212" y2="116" stroke="#f6cf78" strokeOpacity="0.5" />
          <line x1="68" y1="164" x2="212" y2="164" stroke="#f6cf78" strokeOpacity="0.5" />
        </>
      )}

      {variant === 'beacon' && (
        <>
          <polygon points="140,50 220,192 60,192" stroke="#f6cf78" strokeOpacity="0.62" strokeWidth="1.4" />
          <polygon points="140,88 188,174 92,174" stroke={accentHex} strokeOpacity="0.72" strokeWidth="1.4" />
          <circle cx="140" cy="148" r="8" fill="#f6cf78" fillOpacity="0.82" />
        </>
      )}

      {(variant === 'studio-mic' || variant === 'pod-corner' || variant === 'train-voice') && (
        <>
          <rect
            x="114"
            y="72"
            width="52"
            height="92"
            rx="26"
            stroke="#f6cf78"
            strokeOpacity="0.72"
            strokeWidth="1.5"
          />
          <path
            d="M88 134 A52 52 0 0 0 192 134"
            stroke={accentHex}
            strokeOpacity="0.75"
            strokeWidth="1.4"
          />
          <line x1="140" y1="186" x2="140" y2="218" stroke="#dfdcdd" strokeOpacity="0.45" strokeWidth="1.4" />
          <line x1="110" y1="218" x2="170" y2="218" stroke="#f6cf78" strokeOpacity="0.6" strokeWidth="1.4" />
        </>
      )}

      {(variant === 'studio-product' || variant === 'train-photo') && (
        <>
          <circle cx="140" cy="140" r="56" stroke="#f6cf78" strokeOpacity="0.65" strokeWidth="1.5" />
          <circle cx="140" cy="140" r="28" stroke={accentHex} strokeOpacity="0.82" strokeWidth="1.5" />
          <line x1="92" y1="92" x2="112" y2="112" stroke="#dfdcdd" strokeOpacity="0.4" />
          <line x1="188" y1="188" x2="168" y2="168" stroke="#dfdcdd" strokeOpacity="0.4" />
          <line x1="188" y1="92" x2="168" y2="112" stroke="#dfdcdd" strokeOpacity="0.4" />
          <line x1="92" y1="188" x2="112" y2="168" stroke="#dfdcdd" strokeOpacity="0.4" />
        </>
      )}

      {(variant === 'studio-space' || variant === 'train-storyboard') && (
        <>
          <rect x="66" y="78" width="64" height="52" stroke="#f6cf78" strokeOpacity="0.62" strokeWidth="1.3" />
          <rect x="150" y="78" width="64" height="52" stroke={accentHex} strokeOpacity="0.72" strokeWidth="1.3" />
          <rect x="66" y="150" width="64" height="52" stroke={accentHex} strokeOpacity="0.72" strokeWidth="1.3" />
          <rect x="150" y="150" width="64" height="52" stroke="#f6cf78" strokeOpacity="0.62" strokeWidth="1.3" />
        </>
      )}

      {(variant === 'train-graphic' || variant === 'train-motion') && (
        <>
          <path
            d="M72 178 L140 72 L208 178"
            stroke="#f6cf78"
            strokeOpacity="0.72"
            strokeWidth="1.5"
          />
          <path
            d="M94 202 L140 128 L186 202"
            stroke={accentHex}
            strokeOpacity="0.82"
            strokeWidth="1.6"
          />
          <circle cx="140" cy="146" r="10" stroke="#dfdcdd" strokeOpacity="0.6" strokeWidth="1.3" />
        </>
      )}

      {(variant === 'pod-video' || variant === 'pod-edit') && (
        <>
          <line x1="76" y1="140" x2="76" y2="140" stroke="#f6cf78" strokeWidth="4" strokeLinecap="round" />
          <line x1="96" y1="114" x2="96" y2="166" stroke="#f6cf78" strokeOpacity="0.7" strokeWidth="2" />
          <line x1="118" y1="92" x2="118" y2="188" stroke={accentHex} strokeOpacity="0.85" strokeWidth="2.2" />
          <line x1="140" y1="74" x2="140" y2="206" stroke="#f6cf78" strokeOpacity="0.9" strokeWidth="2.4" />
          <line x1="162" y1="92" x2="162" y2="188" stroke={accentHex} strokeOpacity="0.85" strokeWidth="2.2" />
          <line x1="184" y1="114" x2="184" y2="166" stroke="#f6cf78" strokeOpacity="0.7" strokeWidth="2" />
          <line x1="204" y1="130" x2="204" y2="150" stroke="#dfdcdd" strokeOpacity="0.45" strokeWidth="1.8" />
        </>
      )}
    </svg>
  );
}
