import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

interface LanguageSwitcherProps {
  variant?: 'light' | 'dark';
  compactOnMobile?: boolean;
  className?: string;
}

const VietnamFlagIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-3.5' }) => (
  <svg
    viewBox="0 0 30 20"
    className={`${className} rounded-[3px] shadow-xs ring-1 ring-black/15 shrink-0`}
    aria-hidden="true"
  >
    <rect width="30" height="20" fill="#DA251D" />
    <polygon
      points="15,4 16.47,8.53 21.24,8.53 17.38,11.34 18.85,15.87 15,13.07 11.15,15.87 12.62,11.34 8.76,8.53 13.53,8.53"
      fill="#FFCD00"
    />
  </svg>
);

const ThailandFlagIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-3.5' }) => (
  <svg
    viewBox="0 0 30 20"
    className={`${className} rounded-[3px] shadow-xs ring-1 ring-black/15 shrink-0`}
    aria-hidden="true"
  >
    <rect width="30" height="20" fill="#A51931" />
    <rect y="3.33" width="30" height="13.34" fill="#F4F5F8" />
    <rect y="6.67" width="30" height="6.66" fill="#2D2A4A" />
  </svg>
);

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  variant = 'light',
  compactOnMobile = false,
  className = '',
}) => {
  const { lang, setLang, t } = useLanguage();

  const isDark = variant === 'dark';

  return (
    <div
      role="group"
      aria-label={t.langSwitcher.ariaLabel}
      className={`inline-flex items-center p-1 rounded-xl select-none transition-all shrink-0 ${
        isDark
          ? 'bg-slate-900/75 backdrop-blur-xl border border-white/20 shadow-[0_10px_28px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.16)]'
          : 'glass-segment border border-white/90 shadow-xs'
      } ${className}`}
    >
      {/* Left side: Vietnam Flag + Tiếng Việt */}
      <button
        type="button"
        onClick={() => setLang('vi')}
        aria-pressed={lang === 'vi'}
        title={t.langSwitcher.switchToVi}
        className={`inline-flex items-center gap-1.5 min-h-[34px] sm:min-h-[32px] px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all touch-press cursor-pointer ${
          lang === 'vi'
            ? isDark
              ? 'bg-linear-to-b from-amber-400 to-amber-500 text-slate-950 shadow-[0_4px_14px_-2px_rgba(245,158,11,0.55),inset_0_1px_0_rgba(255,255,255,0.6)]'
              : 'tab-3d-active'
            : isDark
            ? 'text-slate-300 hover:text-white hover:bg-white/10'
            : 'text-slate-700 hover:text-slate-950 hover:bg-white/55'
        }`}
      >
        <VietnamFlagIcon className="w-[18px] h-[13px] sm:w-5 sm:h-3.5" />
        <span className={compactOnMobile ? 'hidden sm:inline' : ''}>
          {t.langSwitcher.viLabel}
        </span>
        {compactOnMobile && <span className="sm:hidden">{t.langSwitcher.viShort}</span>}
      </button>

      <div
        aria-hidden="true"
        className={`w-px h-4 mx-0.5 ${isDark ? 'bg-white/15' : 'bg-slate-400/35'}`}
      />

      {/* Right side: ภาษาไทย + Thailand Flag */}
      <button
        type="button"
        onClick={() => setLang('th')}
        aria-pressed={lang === 'th'}
        title={t.langSwitcher.switchToTh}
        className={`inline-flex items-center gap-1.5 min-h-[34px] sm:min-h-[32px] px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all touch-press cursor-pointer ${
          lang === 'th'
            ? isDark
              ? 'bg-linear-to-b from-amber-400 to-amber-500 text-slate-950 shadow-[0_4px_14px_-2px_rgba(245,158,11,0.55),inset_0_1px_0_rgba(255,255,255,0.6)]'
              : 'tab-3d-active'
            : isDark
            ? 'text-slate-300 hover:text-white hover:bg-white/10'
            : 'text-slate-700 hover:text-slate-950 hover:bg-white/55'
        }`}
      >
        <span className={compactOnMobile ? 'hidden sm:inline' : ''}>
          {t.langSwitcher.thLabel}
        </span>
        {compactOnMobile && <span className="sm:hidden">{t.langSwitcher.thShort}</span>}
        <ThailandFlagIcon className="w-[18px] h-[13px] sm:w-5 sm:h-3.5" />
      </button>
    </div>
  );
};
