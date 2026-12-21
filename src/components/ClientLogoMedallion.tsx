import {siteUrl} from '../sitePath';
import { useState } from 'react';
import { ClientBrandItem } from '../config/clientsData';
import { Locale } from '../config/universeData';

interface ClientLogoMedallionProps {
  client: ClientBrandItem;
  locale: Locale;
  isActive: boolean;
  onToggleActive: (clientId: string) => void;
  floatVariant?: 0 | 1 | 2 | null;
  size?: 'featured' | 'gallery';
  indexNumber?: string;
}

export function ClientLogoMedallion({
  client,
  locale,
  isActive,
  onToggleActive,
  floatVariant = null,
  size = 'featured',
  indexNumber,
}: ClientLogoMedallionProps) {
  const isArabic = locale === 'ar';
  const [isHovered, setIsHovered] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const isRevealed = isHovered || isActive;
  const isPearlReveal = client.revealSurface === 'pearl';
  const idleFilterClass =
    client.idleFilter === 'invert-mono'
      ? 'client-logo-idle-invert'
      : 'client-logo-idle-luminous';

  const floatClass =
    floatVariant !== null ? `client-orbit-float-${floatVariant}` : '';

  const stageHeightClass =
    size === 'featured'
      ? 'aspect-[5/4] sm:aspect-[3/2]'
      : 'aspect-[5/4] sm:aspect-[7/5]';

  const logoBoxClass =
    client.shape === 'tall'
      ? 'h-[78%] w-[64%]'
      : client.shape === 'wide'
        ? 'h-[58%] w-[86%]'
        : client.shape === 'square'
          ? 'h-[74%] w-[74%]'
          : 'h-[66%] w-[82%]';

  return (
    <div className="relative">
      {/* Subtle outer aura halo blooming on reveal */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-3 -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(216,162,52,0.28)_0%,rgba(151,37,135,0.22)_52%,transparent_78%)] blur-xl transition-opacity duration-300 ${
          isRevealed ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <button
        type="button"
        data-client-id={client.id}
        data-revealed={isRevealed ? 'true' : 'false'}
        aria-pressed={isActive}
        aria-label={client.name[locale]}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => onToggleActive(client.id)}
        className="group relative flex w-full cursor-pointer flex-col items-center text-center focus-visible:outline-none"
      >
        {/* Visual floating prism wrapper (button hit target stays 100% stationary) */}
        <div
          className={`relative w-full ${floatClass} ${
            isRevealed ? 'client-orbit-float-paused' : ''
          }`}
        >
          {/* Top rotated SIMAH diamond accent pin */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-1 left-1/2 z-20 h-2 w-2 -translate-x-1/2 rotate-45 border transition-all duration-300 ${
              isRevealed
                ? 'scale-110 border-[#f6cf78] bg-[#d8a234] shadow-[0_0_12px_rgba(216,162,52,0.75)]'
                : 'border-[#d8a234]/40 bg-[#140e1f] group-focus-visible:border-[#d8a234]'
            }`}
          />

          {/* Sculpted Chamfered Prism Shell */}
          <div
            className={`client-prism-chamfer client-prism-surface relative flex w-full items-center justify-center overflow-hidden border transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${stageHeightClass} ${
              isRevealed
                ? '-translate-y-1.5 border-[#d8a234]/75 shadow-[0_20px_42px_rgba(0,0,0,0.68),0_0_28px_rgba(216,162,52,0.2)]'
                : 'border-white/15 group-focus-visible:border-[#d8a234]/75'
            }`}
          >
          {size === 'featured' && isRevealed && <GlareHover />}
          {/* Specular champagne top hairline */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-6 top-0 z-20 h-px bg-gradient-to-r from-transparent via-[#f6cf78]/75 to-transparent transition-opacity duration-300 ${
              isRevealed ? 'opacity-100' : 'opacity-30'
            }`}
          />

          {/* Illuminated brand-color backing plate (cross-fades smoothly on hover/tap so every authentic ink pops crisply) */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isPearlReveal
                ? 'bg-[radial-gradient(ellipse_at_50%_42%,#ffffff_0%,#f5f1f7_68%,#ebe4ee_100%)]'
                : 'bg-[radial-gradient(ellipse_at_50%_38%,rgba(58,25,71,0.96)_0%,rgba(22,12,33,0.98)_65%,rgba(12,7,19,1)_100%)]'
            } ${isRevealed ? 'opacity-100' : 'opacity-0'}`}
          />

          {/* Subtle corner index numeral in gallery view */}
          {indexNumber && (
            <span
              aria-hidden="true"
              className={`latin-meta pointer-events-none absolute top-0.5 start-1 hidden sm:block z-20 font-display text-[0.625rem] tracking-[0.16em] tabular-nums transition-colors duration-300 ${
                isRevealed
                  ? isPearlReveal
                    ? 'text-[#3d1b43]/55'
                    : 'text-[#f6cf78]/75'
                  : 'text-white/25'
              }`}
            >
              {indexNumber}
            </span>
          )}

          {/* Logo Container preserving natural aspect ratio without clipping or stretching */}
          <div
            className={`relative z-10 flex items-center justify-center p-0.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${logoBoxClass} ${
              isRevealed ? 'scale-[1.03]' : 'scale-100'
            }`}
          >
            {imgFailed ? (
              <span
                className={`text-sm font-medium transition-colors duration-300 ${
                  isRevealed
                    ? isPearlReveal
                      ? 'text-[#1c1026]'
                      : 'text-[#f6cf78]'
                    : 'text-[#dfdcdd]/80'
                }`}
              >
                {client.name[locale]}
              </span>
            ) : (
              <img
                src={siteUrl(client.logoSrc)}
                alt={client.name[locale]}
                width={client.width}
                height={client.height}
                loading="lazy"
                decoding="async"
                fetchPriority="low"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                style={{
                  transform: `scale(${client.opticalScale})`,
                }}
                className={`max-h-full max-w-full object-contain transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isRevealed ? 'client-logo-revealed' : idleFilterClass
                }`}
              />
            )}
          </div>
          </div>
        </div>

        {/* Quiet unboxed brand title caption below prism */}
        <span
          className={`client-logo-caption mt-2 block max-w-full text-balance text-[11px] leading-[1.55] [overflow-wrap:anywhere] sm:text-xs transition-colors duration-300 ${
            isArabic ? 'ar-meta' : 'tracking-[0.02em]'
          } ${isRevealed ? 'text-[#f6cf78]' : 'text-[#b5abb7]'}`}
        >
          {client.name[locale]}
        </span>
      </button>
    </div>
  );
}

function GlareHover() {
  return <span aria-hidden="true" className="client-glare" />;
}
