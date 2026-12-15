import { ArrowRight, X } from 'lucide-react';
import {
  FocusTargetId,
  LightingPresetId,
  Locale,
  getServiceById,
  getWorldSpec,
} from '../config/universeData';

interface InspectionHudProps {
  activeTarget: FocusTargetId;
  hoveredWorld: Exclude<FocusTargetId, 'universe'> | null;
  hoveredServiceId: string | null;
  selectedServiceId: string | null;
  lightingPreset: LightingPresetId;
  motionEnabled: boolean;
  hudCollapsed: boolean;
  locale: Locale;
  onSelectTarget: (target: FocusTargetId) => void;
  onSelectService: (serviceId: string | null) => void;
  onSelectLighting: (preset: LightingPresetId) => void;
  onToggleMotion: () => void;
  onToggleHud: () => void;
  onResetView: () => void;
  onExitInspectMode: () => void;
}

export function InspectionHud({
  activeTarget,
  hoveredWorld,
  hoveredServiceId,
  selectedServiceId,
  locale,
  onSelectService,
  onExitInspectMode,
}: InspectionHudProps) {
  const isArabic = locale === 'ar';
  const activeWorldSpec =
    activeTarget !== 'universe' ? getWorldSpec(activeTarget) : null;
  const hoveredSpec = hoveredWorld ? getWorldSpec(hoveredWorld) : null;
  const hoveredService = hoveredServiceId
    ? getServiceById(hoveredServiceId)
    : null;
  const selectedService = selectedServiceId
    ? getServiceById(selectedServiceId)
    : null;

  return (
    <div
      data-active-view className="pointer-events-none fixed inset-0 z-40 flex flex-col justify-between px-4 pt-4 pb-14 sm:px-6 sm:pt-6 sm:pb-16"
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      {/* Clean unobstructed top bar with Back to Website */}
      <header className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto select-none">
          <div className="flex items-baseline gap-3">
            <span className="brand-wordmark text-lg font-semibold tracking-[0.24em] text-[#f4f1f5] uppercase sm:text-xl">
              SIMAH
            </span>
            {activeWorldSpec && (
              <>
                <span className="hidden h-3.5 w-px bg-[#d8a234]/45 sm:inline-block" />
                <span
                  className={`hidden text-xs text-[#d8a234] sm:inline ${
                    isArabic ? 'ar-meta' : 'tracking-[0.12em]'
                  }`}
                >
                  {activeWorldSpec.name[locale]}
                </span>
              </>
            )}
          </div>
          <p
            className={`mt-1 text-[0.6875rem] text-[#8d8290] ${
              isArabic ? 'ar-meta' : 'tracking-[0.06em]'
            }`}
          >
            {isArabic
              ? 'اسحب للتدوير · مرّر للتقريب · انقر على أي مجسم أو خدمة'
              : 'Drag to orbit · Scroll to zoom · Click any sculpture or orbiting service'}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onExitInspectMode} aria-label="العودة للموقع" className="header-return pointer-events-auto">
                <ArrowRight aria-hidden="true" />
              </button>

          
        </div>
      </header>

      {/* Subtle hover hint or compact selected-service caption only — no bulky control bar */}
      <div className="flex flex-col items-start gap-2">
        {hoveredService && hoveredService.id !== selectedServiceId && (
          <div className="pointer-events-none border border-[#d8a234]/35 bg-[#0b0811]/92 px-3.5 py-1.5 text-xs tracking-wide text-[#f4f1f5]">
            <span className="text-[#d8a234]">{hoveredService.name[locale]}</span>
            <span className="mx-2 text-white/25">·</span>
            <span className="text-[#b8adb9]">
              {isArabic ? 'انقر لعرض التفاصيل' : 'Click to inspect service'}
            </span>
          </div>
        )}

        {!hoveredService && hoveredSpec && activeTarget !== hoveredSpec.id && (
          <div className="pointer-events-none border border-white/12 bg-[#0b0811]/92 px-3.5 py-1.5 text-xs tracking-wide text-[#f4f1f5]">
            <span className="text-[#d8a234]">{hoveredSpec.index}</span>
            <span className="mx-2 text-white/25">/</span>
            <span className="font-medium">{hoveredSpec.name[locale]}</span>
          </div>
        )}

        {selectedService && (
          <div className="pointer-events-auto flex max-w-md items-start justify-between gap-4 border border-[#d8a234]/40 bg-[#0b0811]/94 p-4">
            <div>
              <p className="text-xs font-semibold text-[#d8a234]">
                {selectedService.name[locale]}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#cfc5d1]">
                {selectedService.summary[locale]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectService(null)}
              aria-label={isArabic ? 'إغلاق الوصف' : 'Dismiss service details'}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-white/12 text-[#b8adb9] transition-colors hover:border-white/30 hover:text-[#f4f1f5]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
