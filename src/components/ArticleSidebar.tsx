import { Check, Copy, FileText, Info, Printer } from 'lucide-react';
import {
  ARTICLE_META,
  PROFILE_FACTS,
  type SiteSectionId,
  TABLE_OF_CONTENTS_ITEMS,
  type TocItem,
} from '../data/articleData';

interface ArticleSidebarProps {
  activeTocId: string;
  copiedLink: boolean;
  copiedText: boolean;
  onNavigateToc: (item: TocItem) => void;
  onSelectSection: (sectionId: SiteSectionId) => void;
  onCopyLink: () => void;
  onCopyFullText: () => void;
  onPrint: () => void;
  onOpenLightbox: () => void;
}

export function ArticleSidebar({
  activeTocId,
  copiedLink,
  copiedText,
  onNavigateToc,
  onSelectSection,
  onCopyLink,
  onCopyFullText,
  onPrint,
  onOpenLightbox,
}: ArticleSidebarProps) {
  return (
    <aside className="space-y-6 lg:sticky lg:top-16 self-start print:hidden">
      {/* Quick profile summary */}
      <div className="bg-[var(--surface-bg)] border border-[var(--line-subtle)] rounded-lg p-5">
        <div className="flex items-center gap-4 pb-4 border-b border-[var(--line-subtle)]">
          <button
            type="button"
            onClick={onOpenLightbox}
            aria-label="تكبير صورة ليث رباح الدين مخلف"
            className="w-16 h-20 rounded-md overflow-hidden shrink-0 bg-[var(--surface-muted)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E1E]"
          >
            <img
              src={ARTICLE_META.imageSrc}
              alt={ARTICLE_META.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top"
            />
          </button>
          <button
            type="button"
            onClick={() => onSelectSection('profile')}
            className="min-w-0 text-right group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E1E] rounded"
          >
            <p className="text-xs text-[var(--ink-muted)] mb-1">محور التقرير</p>
            <p className="font-display text-base font-bold text-[var(--ink-primary)] group-hover:text-[#C81E1E] transition-colors leading-snug">
              ليث رباح الدين مخلف
            </p>
            <p className="text-xs text-[#C81E1E] font-medium mt-1">خبير تقني شاب</p>
          </button>
        </div>

        <dl className="mt-4 space-y-2.5 text-sm">
          {PROFILE_FACTS.slice(1, 4).map((fact) => (
            <div key={fact.label} className="flex items-baseline justify-between gap-3">
              <dt className="text-[var(--ink-muted)] shrink-0">{fact.label}</dt>
              <dd className="text-[var(--ink-primary)] font-medium text-left tabular-nums">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>

        <button
          type="button"
          onClick={() => onSelectSection('profile')}
          className="mt-4 w-full py-2 px-3 text-xs font-semibold rounded-md border border-[var(--line-strong)] text-[#1D1D1D] hover:border-[#C81E1E] hover:text-[#C81E1E] transition-colors cursor-pointer"
        >
          فتح البطاقة التعريفية الكاملة
        </button>
      </div>

      {/* Classic ranked section index box */}
      <nav
        aria-label="محاور التقرير"
        className="bg-[var(--surface-bg)] border border-[var(--line-subtle)] rounded-lg overflow-hidden"
      >
        <div className="bg-[#1D1D1D] px-4 py-3 flex items-center justify-between">
          <h2 className="font-display text-sm font-bold text-white">أبرز محاور التقرير</h2>
          <span className="w-2 h-2 rounded-xs bg-[#C81E1E]" aria-hidden="true" />
        </div>
        <ol className="divide-y divide-[var(--line-subtle)]">
          {TABLE_OF_CONTENTS_ITEMS.map((item, idx) => {
            const isActive = activeTocId === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigateToc(item)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`w-full text-right flex items-center gap-3 px-4 py-3 text-sm transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#FDF2F2] text-[#C81E1E] font-semibold'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded text-xs font-bold tabular-nums flex items-center justify-center shrink-0 ${
                      isActive
                        ? 'bg-[#C81E1E] text-white'
                        : 'bg-[var(--surface-muted)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="truncate">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Utility actions */}
      <div className="bg-[var(--surface-bg)] border border-[var(--line-subtle)] rounded-lg p-5">
        <h2 className="font-display text-sm font-bold text-[var(--ink-primary)] pb-3 border-b border-[var(--line-subtle)]">
          أدوات المشاركة والنسخ
        </h2>
        <div className="mt-3 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onCopyLink}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium rounded-md border border-[var(--line-strong)] bg-[var(--surface-bg)] text-[var(--ink-primary)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E1E]"
          >
            {copiedLink ? (
              <>
                <Check className="w-4 h-4 text-[#C81E1E]" aria-hidden="true" />
                <span>تم نسخ رابط الصفحة</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>نسخ رابط المقال</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onCopyFullText}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium rounded-md border border-[var(--line-strong)] bg-[var(--surface-bg)] text-[var(--ink-primary)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E1E]"
          >
            {copiedText ? (
              <>
                <Check className="w-4 h-4 text-[#C81E1E]" aria-hidden="true" />
                <span>تم نسخ نص المقال</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>نسخ النص الكامل</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-md bg-[#C81E1E] text-white hover:bg-[#A61717] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E1E]"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>طباعة / حفظ PDF</span>
          </button>
        </div>
      </div>

      {/* Honest preview notice */}
      <div className="bg-[var(--surface-muted)]/70 border border-[var(--line-subtle)] rounded-lg p-5">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs leading-relaxed text-[var(--ink-secondary)] space-y-1.5">
            <p className="font-semibold text-[var(--ink-primary)]">ملاحظة تحريرية</p>
            <p>
              هذه الصفحة مسودة معاينة مستقلة بصياغة إخبارية حديثة، وليست مقالاً منشوراً رسمياً أو
              تابعاً لصحيفة مصراوي أو الشورى.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
