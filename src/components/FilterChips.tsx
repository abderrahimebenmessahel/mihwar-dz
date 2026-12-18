import { useDesignContent } from './DesignContent';
import type { FilterGroup, FilterState, Lang } from '../types/mihwar';
import { ChevronDownIcon } from './Icons';

export interface FilterChipsProps {
  groups: FilterGroup[];
  value: FilterState;
  onChange: (next: FilterState) => void;
  lang?: Lang;
}

export function FilterChips({ groups, value, onChange, lang = 'ar' }: FilterChipsProps) {
  const {strings:STRINGS}=useDesignContent();
  const t = STRINGS[lang];

  const handleToggle = (groupId: string, optionId: string) => {
    if (groupId === 'category') {
      onChange({
        ...value,
        category: value.category === optionId || optionId === 'all' ? null : optionId,
      });
      return;
    }
    if (groupId === 'freeOnly') {
      onChange({ ...value, freeOnly: !value.freeOnly });
      return;
    }
    if (groupId === 'arabicOnly') {
      onChange({ ...value, arabicOnly: !value.arabicOnly });
      return;
    }
    if (groupId === 'wilayaOnly') {
      onChange({ ...value, wilayaOnly: !value.wilayaOnly });
    }
  };

  const hasActiveFilters =
    value.category !== null || value.freeOnly || value.arabicOnly || value.wilayaOnly;

  return (
    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
      {groups.map((group) => {
        if (group.type === 'single') {
          const groupLabel = lang === 'fr' && group.labelFr ? group.labelFr : group.labelAr;
          const isCategorySelected = value.category !== null;
          return (
            <div key={group.id} className="relative inline-flex items-center">
              <label htmlFor={`filter-${group.id}`} className="sr-only">
                {groupLabel}
              </label>
              <select
                id={`filter-${group.id}`}
                aria-label={groupLabel}
                value={value.category ?? 'all'}
                onChange={(e) => handleToggle(group.id, e.target.value)}
                className={`appearance-none min-h-[38px] ps-3.5 pe-8 py-1.5 rounded-[var(--radius-sm)] border text-[length:var(--text-xs)] font-semibold focus:border-[var(--border-accent)] cursor-pointer transition-all duration-200 backdrop-blur-md active:scale-[0.97] ${
                  isCategorySelected
                    ? 'bg-[image:var(--gradient-cta)] border-transparent text-[var(--text-on-accent)] shadow-[var(--glow-button)]'
                    : 'bg-white/[0.065] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-white/[0.11] hover:border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {group.options.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-[#140B2E] text-[var(--text-primary)]">
                    {opt.id === 'all'
                      ? groupLabel
                      : lang === 'fr' && opt.labelFr
                      ? opt.labelFr
                      : opt.labelAr}{opt.count!==undefined?` (${opt.count})`:''}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="w-3.5 h-3.5 text-[var(--text-secondary)] pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2" />
            </div>
          );
        }

        const opt = group.options[0];
        if (!opt) return null;
        const isActive =
          (group.id === 'freeOnly' && value.freeOnly) ||
          (group.id === 'arabicOnly' && value.arabicOnly) ||
          (group.id === 'wilayaOnly' && value.wilayaOnly);

        const label = lang === 'fr' && opt.labelFr ? opt.labelFr : opt.labelAr;

        return (
          <button
            key={group.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => handleToggle(group.id, opt.id)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-[var(--radius-sm)] border text-[length:var(--text-xs)] font-semibold whitespace-nowrap shrink-0 transition-all duration-200 cursor-pointer backdrop-blur-md active:scale-[0.96] ${
              isActive
                ? 'bg-[image:var(--gradient-cta)] border-transparent text-[var(--text-on-accent)] shadow-[var(--glow-button)]'
                : 'bg-white/[0.065] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:bg-white/[0.11] hover:text-[var(--text-primary)] hover:border-[var(--border-subtle)]'
            }`}
          >
            {label}{opt.count!==undefined?` (${opt.count})`:''}
          </button>
        );
      })}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={() =>
            onChange({
              category: null,
              freeOnly: false,
              arabicOnly: false,
              wilayaOnly: false,
            })
          }
          className="min-h-[38px] px-2.5 py-1 text-[length:var(--text-xs)] font-semibold text-[var(--accent-bright)] hover:text-[var(--text-primary)] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          {t.clearFilters}
        </button>
      )}
    </div>
  );
}
