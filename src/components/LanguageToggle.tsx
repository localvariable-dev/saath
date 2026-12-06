/** Bilingual language switcher pill (मराठी | EN). */
import React from 'react';
import { Languages } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';

interface LanguageToggleProps {
  variant?: 'light' | 'dark';
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({ variant = 'light' }) => {
  const { locale, setLocale } = useLocale();

  const wrapperClass =
    variant === 'dark'
      ? 'bg-white/10 border-white/20 text-white'
      : 'bg-[#F4EFE6] border-[#DFD6C7] text-[#1F1A17]';

  return (
    <div
      role="group"
      aria-label="Language toggle"
      className={`inline-flex items-center gap-1 p-1 rounded-full border text-xs font-semibold ${wrapperClass}`}
    >
      <Languages className="w-3.5 h-3.5 mx-1.5 opacity-75 shrink-0" />
      <button
        type="button"
        onClick={() => setLocale('mr')}
        aria-pressed={locale === 'mr'}
        className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
          locale === 'mr'
            ? variant === 'dark'
              ? 'bg-[#E8C589] text-[#2B1D1B]'
              : 'bg-[#8B2635] text-white'
            : 'opacity-75 hover:opacity-100'
        }`}
      >
        मराठी
      </button>
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={`px-2.5 py-1 rounded-full transition cursor-pointer ${
          locale === 'en'
            ? variant === 'dark'
              ? 'bg-[#E8C589] text-[#2B1D1B]'
              : 'bg-[#8B2635] text-white'
            : 'opacity-75 hover:opacity-100'
        }`}
      >
        EN
      </button>
    </div>
  );
};
