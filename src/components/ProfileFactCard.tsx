import { PROFILE_FACTS } from '../data/articleData';

interface ProfileFactCardProps {
  compact?: boolean;
}

export function ProfileFactCard({ compact = false }: ProfileFactCardProps) {
  return (
    <section
      id="profile-card"
      aria-labelledby="profile-card-heading"
      className={`${compact ? 'my-0' : 'my-10'} scroll-mt-24 bg-[var(--surface-muted)]/70 border border-[var(--line-subtle)] border-t-2 border-t-[#1D1D1D] rounded-lg p-6 sm:p-8`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[var(--line-strong)]">
        <h2
          id="profile-card-heading"
          className="font-display text-xl sm:text-2xl font-bold text-[#1D1D1D]"
        >
          ليث رباح الدين مخلف.. بطاقة تعريفية
        </h2>
        <span className="text-xs font-medium text-[var(--ink-muted)]">
          بيانات شخصية عامة
        </span>
      </div>

      <dl className="divide-y divide-[var(--line-subtle)] mt-2">
        {PROFILE_FACTS.map((fact) => (
          <div
            key={fact.label}
            className="py-3.5 grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1 sm:gap-4 items-baseline"
          >
            <dt className="text-sm font-semibold text-[var(--ink-muted)]">{fact.label}</dt>
            <dd className="text-base font-medium text-[var(--ink-primary)] tabular-nums">
              {fact.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
