import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface SmartDropdownOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  badge?: string;
  badgeClass?: string;
  icon?: React.ReactNode;
}

interface SmartDropdownProps<T extends string = string> {
  label?: string;
  value: T;
  options: SmartDropdownOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  searchable?: boolean;
  align?: 'start' | 'end';
  triggerClassName?: string;
  menuWidthClass?: string;
  footerAction?: {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
  };
}

export function SmartDropdown<T extends string = string>({
  label,
  value,
  options,
  onChange,
  placeholder = 'اختر خياراً',
  searchable = false,
  align = 'start',
  triggerClassName = '',
  menuWidthClass = 'min-w-[260px] w-full',
  footerAction,
}: SmartDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(trimmed) ||
        (opt.description && opt.description.toLowerCase().includes(trimmed)) ||
        (opt.badge && opt.badge.toLowerCase().includes(trimmed)),
    );
  }, [options, query]);

  const closeMenu = () => {
    setOpen(false);
    setQuery('');
  };

  const openMenu = () => {
    setQuery('');
    setFocusedIndex(Math.max(0, options.findIndex((opt) => opt.value === value)));
    setOpen(true);
  };

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        closeMenu();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (open && searchable) {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 40);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [open, searchable]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % Math.max(1, filteredOptions.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setFocusedIndex((prev) =>
        prev <= 0 ? Math.max(0, filteredOptions.length - 1) : prev - 1,
      );
    } else if (event.key === 'Enter' && filteredOptions[focusedIndex]) {
      event.preventDefault();
      onChange(filteredOptions[focusedIndex].value);
      closeMenu();
    }
  };

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      {label && (
        <span className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400">
          {label}
        </span>
      )}
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? closeMenu() : openMenu())}
        className={`group flex w-full items-center justify-between gap-2.5 rounded-2xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 text-right text-sm font-medium text-slate-800 shadow-sm transition hover:border-emerald-500/50 hover:bg-emerald-50/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/35 dark:border-white/10 dark:bg-[#16202a] dark:text-slate-100 dark:hover:border-emerald-400/55 dark:hover:bg-emerald-500/15 dark:active:bg-emerald-500/20 dark:focus-visible:bg-emerald-500/15 ${triggerClassName}`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {selectedOption?.icon && (
            <span className="flex shrink-0 items-center justify-center">{selectedOption.icon}</span>
          )}
          <div className="min-w-0 truncate">
            <span className="block truncate font-semibold">
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </div>
          {selectedOption?.badge && (
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                selectedOption.badgeClass ??
                'bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200'
              }`}
            >
              {selectedOption.badge}
            </span>
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-emerald-600 dark:text-emerald-400' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={`animate-dropdown glass-card-strong absolute z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200/80 shadow-2xl dark:border-white/10 dark:bg-[#16202a]/96 ${menuWidthClass} ${
            align === 'end' ? 'left-0' : 'right-0'
          }`}
        >
          {searchable && (
            <div className="border-b border-slate-200/70 p-2.5 dark:border-slate-700/60">
              <div className="flex items-center gap-2 rounded-xl bg-slate-100/80 px-3 py-1.5 dark:bg-slate-800/80">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="بحث سريع..."
                  className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
                />
              </div>
            </div>
          )}

          <div className="max-h-72 overflow-y-auto p-1.5">
            {filteredOptions.length === 0 ? (
              <div className="px-3 py-5 text-center text-xs text-slate-400">
                لا توجد نتائج مطابقة
              </div>
            ) : (
              filteredOptions.map((opt, index) => {
                const isSelected = opt.value === value;
                const isFocused = index === focusedIndex;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setFocusedIndex(index)}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-start justify-between gap-2.5 rounded-xl px-3 py-2.5 text-right transition ${
                      isSelected
                        ? 'bg-emerald-500/15 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-100'
                        : isFocused
                          ? 'bg-emerald-50/70 text-slate-900 dark:bg-emerald-500/10 dark:text-white'
                          : 'text-slate-700 hover:bg-emerald-50/60 dark:text-slate-200 dark:hover:bg-emerald-500/10'
                    }`}
                  >
                    <div className="flex min-w-0 items-start gap-2.5">
                      {opt.icon && <span className="mt-0.5 shrink-0">{opt.icon}</span>}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold">{opt.label}</span>
                          {opt.badge && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                opt.badgeClass ??
                                'bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                              }`}
                            >
                              {opt.badge}
                            </span>
                          )}
                        </div>
                        {opt.description && (
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            {opt.description}
                          </p>
                        )}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {footerAction && (
            <div className="border-t border-slate-200/70 p-2 dark:border-slate-700/60">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  footerAction.onClick();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500/12 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-200"
              >
                {footerAction.icon}
                <span>{footerAction.label}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
