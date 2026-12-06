/** App-themed dropdown selector replacing native Android/browser <select> dialogs. */
import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

export interface ThemedSelectOption<T extends string = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface ThemedSelectProps<T extends string = string> {
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<ThemedSelectOption<T>>;
  label?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export function ThemedSelect<T extends string = string>({
  value,
  onChange,
  options,
  label,
  placeholder,
  className = '',
  disabled = false,
  ariaLabel,
}: ThemedSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handlePick = (opt: ThemedSelectOption<T>) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel || label}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 text-left px-3.5 py-2.5 rounded-xl border border-[#DFD6C7] bg-white text-sm text-[#1F1A17] hover:border-[#8B2635]/50 focus:outline-none focus:ring-2 focus:ring-[#8B2635]/20 focus:border-[#8B2635] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      >
        <span className={`truncate ${selected ? 'text-[#1F1A17]' : 'text-[#6B615A]'}`}>
          {selected?.label ?? placeholder ?? ''}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[#6B615A] transition-transform duration-150 ${
            open ? 'rotate-180 text-[#8B2635]' : ''
          }`}
        />
      </button>

      {open && (
        <>
          {/* Mobile bottom-sheet backdrop & panel */}
          <div
            className="sm:hidden fixed inset-0 z-50 bg-[#1F1A17]/40 backdrop-blur-[1px] flex items-end justify-center"
            onClick={() => setOpen(false)}
          >
            <div
              role="listbox"
              id={listboxId}
              aria-label={ariaLabel || label}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg bg-[#FAF7F2] rounded-t-3xl border-t border-[#EAE2D6] shadow-2xl pb-6 pt-3 px-4 max-h-[70vh] flex flex-col"
            >
              <div className="w-10 h-1 rounded-full bg-[#DFD6C7] mx-auto mb-3" />
              <div className="flex items-center justify-between px-1 pb-2.5 border-b border-[#EAE2D6]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B615A]">
                  {label || ariaLabel || ''}
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[#EAE2D6]/60 text-[#6B615A] cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="overflow-y-auto pt-2 space-y-1">
                {options.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={opt.disabled}
                      onClick={() => handlePick(opt)}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-2xl text-sm text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        isSelected
                          ? 'bg-[#8B2635]/10 text-[#8B2635] font-semibold border border-[#8B2635]/25'
                          : 'bg-white/80 text-[#1F1A17] hover:bg-white border border-transparent'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected && <Check className="w-4 h-4 shrink-0 text-[#8B2635]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Desktop anchored popover */}
          <div
            role="listbox"
            id={listboxId}
            aria-label={ariaLabel || label}
            className="hidden sm:block absolute left-0 right-0 mt-1.5 z-40 bg-white rounded-2xl border border-[#DFD6C7] shadow-xl py-1.5 max-h-64 overflow-y-auto"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  onClick={() => handlePick(opt)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 text-sm text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    isSelected
                      ? 'bg-[#FAF7F2] text-[#8B2635] font-semibold'
                      : 'text-[#1F1A17] hover:bg-[#FAF7F2]'
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0 text-[#8B2635]" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
