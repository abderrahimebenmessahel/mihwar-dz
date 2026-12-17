import type { CategoryItem, Lang } from '../types/mihwar';
import { CategoryGlyph } from './Icons';

export interface CategoryRailProps {
  categories: CategoryItem[];
  onSelect: (categoryId: string) => void;
  selectedId?: string | null;
  lang?: Lang;
}

export function CategoryRail({
  categories,
  onSelect,
  selectedId = null,
  lang = 'ar',
}: CategoryRailProps) {
  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3"
      role="list"
    >
      {categories.map((cat) => {
        const isActive = selectedId === cat.id;
        const label = lang === 'fr' && cat.labelFr ? cat.labelFr : cat.labelAr;

        return (
          <a
            key={cat.id}
            href={`${lang === "fr" ? "/fr" : ""}/apps/?category=${cat.id}`}
            
            aria-pressed={isActive}
            className={`group surface-glass-interactive min-h-[88px] sm:min-h-[96px] p-3 sm:p-3.5 rounded-[var(--radius-md)] border flex flex-col items-center justify-center gap-2.5 text-center hover:-translate-y-1 cursor-pointer ${
              isActive
                ? 'bg-[image:var(--gradient-cta)] border-transparent text-[var(--text-on-accent)] shadow-[var(--glow-button)]'
                : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-accent)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span
              className={`w-10 h-10 rounded-[var(--radius-sm)] border flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${
                isActive
                  ? 'border-white/30 bg-white/[0.16] text-white'
                  : 'border-white/[0.14] bg-white/[0.06] text-[var(--text-secondary)] group-hover:border-[var(--border-accent)]/60 group-hover:bg-[var(--accent-tint)] group-hover:text-white'
              }`}
            >
              <CategoryGlyph name={cat.icon} className="w-5 h-5" />
            </span>
            <span className="text-[length:var(--text-xs)] font-semibold leading-snug line-clamp-2">
              {label}
            </span>
          </a>
        );
      })}
    </div>
  );
}
