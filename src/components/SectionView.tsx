import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ExternalLink,
  Info,
  Maximize2,
} from 'lucide-react';
import {
  ARTICLE_META,
  ARTICLE_SECTIONS,
  type ArticleSection,
  SITE_SECTIONS,
  type SiteSection,
  type SiteSectionId,
} from '../data/articleData';
import { ProfileFactCard } from './ProfileFactCard';

interface SectionViewProps {
  section: SiteSection;
  selectedTopicId: string | null;
  fontScaleClass: string;
  imageError: boolean;
  onImageError: () => void;
  onOpenLightbox: () => void;
  onSelectSection: (sectionId: SiteSectionId, topicId?: string | null) => void;
  onSelectTopic: (topicId: string | null) => void;
}

export function SectionView({
  section,
  selectedTopicId,
  fontScaleClass,
  imageError,
  onImageError,
  onOpenLightbox,
  onSelectSection,
  onSelectTopic,
}: SectionViewProps) {
  const topics: ArticleSection[] = section.topicIds
    .map((id) => ARTICLE_SECTIONS.find((item) => item.id === id))
    .filter((item): item is ArticleSection => Boolean(item));

  const selectedTopic = selectedTopicId
    ? topics.find((item) => item.id === selectedTopicId) ?? null
    : null;

  const sectionIndex = SITE_SECTIONS.findIndex((s) => s.id === section.id);
  const prevSection = sectionIndex > 0 ? SITE_SECTIONS[sectionIndex - 1] : null;
  const nextSection =
    sectionIndex >= 0 && sectionIndex < SITE_SECTIONS.length - 1
      ? SITE_SECTIONS[sectionIndex + 1]
      : null;

  return (
    <article className="print-only-full bg-[var(--surface-bg)] border border-[var(--line-subtle)] rounded-xl p-6 sm:p-10">
      {/* Breadcrumb navigation */}
      <nav aria-label="مسار التصفح" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[var(--ink-muted)]">
        <button
          type="button"
          onClick={() => onSelectSection('report')}
          className="hover:text-[#C81E1E] transition-colors cursor-pointer whitespace-nowrap"
        >
          {ARTICLE_META.publicationName}
        </button>
        <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {selectedTopic ? (
          <>
            <button
              type="button"
              onClick={() => onSelectTopic(null)}
              className="hover:text-[#C81E1E] transition-colors cursor-pointer whitespace-nowrap"
            >
              {section.label}
            </button>
            <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="text-[var(--ink-primary)] font-medium truncate max-w-[260px]">
              {selectedTopic.navLabel ?? selectedTopic.heading}
            </span>
          </>
        ) : (
          <span className="text-[var(--ink-primary)] font-medium">{section.label}</span>
        )}
      </nav>

      {/* Section header */}
      <header className="pb-7 border-b border-[var(--line-subtle)]">
        <p className="text-xs sm:text-sm font-semibold text-[#C81E1E] tracking-wide mb-2.5">
          {section.kicker}
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold leading-[1.4] text-[#1D1D1D] text-balance">
          {selectedTopic ? selectedTopic.heading : section.title}
        </h1>
        {!selectedTopic && (
          <p className="mt-3 font-prose text-base sm:text-lg leading-[1.8] text-[var(--ink-secondary)] max-w-[68ch]">
            {section.description}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[var(--line-subtle)] text-xs sm:text-sm text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="tabular-nums">{ARTICLE_META.publishDate}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {selectedTopic
                ? `${selectedTopic.paragraphs.length} فقرات`
                : section.id === 'profile'
                  ? 'ملف تعريفي'
                  : `${topics.length} محاور`}
            </span>
            <span aria-hidden="true">·</span>
            <span>{section.readTime}</span>
          </div>

          <button
            type="button"
            onClick={() => onSelectSection('report')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C81E1E] hover:text-[#A61717] transition-colors cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>عرض التقرير الكامل</span>
          </button>
        </div>
      </header>

      {/* Focused single topic reader inside section */}
      {selectedTopic ? (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => onSelectTopic(null)}
            className="mb-6 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1D1D1D] hover:text-[#C81E1E] transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>العودة إلى قائمة محاور {section.label}</span>
          </button>

          <div className={`font-prose text-[var(--ink-secondary)] ${fontScaleClass}`}>
            <div className="space-y-5 max-w-[68ch]">
              {selectedTopic.paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={idx === 0 ? 'text-[var(--ink-primary)] font-medium' : ''}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {selectedTopic.pullQuote && (
              <blockquote className="my-8 py-6 border-y border-[var(--line-strong)] max-w-[64ch]">
                <p className="font-prose text-xl sm:text-[22px] leading-[1.75] text-[var(--ink-primary)] text-center font-medium">
                  {selectedTopic.pullQuote}
                </p>
              </blockquote>
            )}
          </div>

          {/* Other topics in the same section */}
          {topics.length > 1 && (
            <div className="mt-10 pt-8 border-t border-[var(--line-subtle)]">
              <h2 className="font-display text-base font-bold text-[#1D1D1D] mb-4">
                محاور أخرى ضمن {section.label}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {topics
                  .filter((item) => item.id !== selectedTopic.id)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectTopic(item.id)}
                      className="text-right p-4 rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-muted)]/40 hover:border-[#C81E1E]/50 hover:bg-[#FDF2F2]/50 transition-colors cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <span className="font-display text-sm font-bold text-[#1D1D1D] leading-snug">
                        {item.heading}
                      </span>
                      <span className="text-xs text-[#C81E1E] font-medium inline-flex items-center gap-1">
                        <span>قراءة المحور</span>
                        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Profile dedicated view */}
          {section.id === 'profile' && (
            <div className="mt-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] gap-8 items-start">
                <figure className="flex flex-col">
                  <div className="relative aspect-[3/4] max-h-[420px] rounded-lg overflow-hidden bg-[var(--surface-muted)] border border-[var(--line-subtle)] group">
                    {!imageError ? (
                      <>
                        <img
                          src={ARTICLE_META.imageSrc}
                          alt={ARTICLE_META.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={onImageError}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <button
                          type="button"
                          onClick={onOpenLightbox}
                          aria-label="عرض الصورة بالحجم الكامل"
                          className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white bg-slate-950/75 hover:bg-slate-950/90 rounded-md transition-colors cursor-pointer print:hidden"
                        >
                          <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>تكبير</span>
                        </button>
                      </>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FDF2F2] to-[var(--surface-muted)]">
                        <span className="font-display text-lg font-bold text-[#1D1D1D]">
                          ليث رباح الدين مخلف
                        </span>
                        <span className="text-xs text-[var(--ink-muted)] mt-1">
                          صورة شخصية مرفقة للتقرير
                        </span>
                      </div>
                    )}
                  </div>
                  <figcaption className="mt-2.5 text-xs text-[var(--ink-muted)] leading-relaxed">
                    {ARTICLE_META.imageCaption}
                  </figcaption>
                </figure>

                <div>
                  <ProfileFactCard compact />
                </div>
              </div>
            </div>
          )}

          {/* References dedicated view */}
          {section.id === 'references' && (
            <div className="mt-8 space-y-6">
              <div className="rounded-lg border border-[var(--line-subtle)] border-t-2 border-t-[#C81E1E] bg-[var(--surface-muted)]/50 p-6">
                <p className="text-xs font-semibold text-[#C81E1E] mb-2">
                  {ARTICLE_META.reference.label}
                </p>
                <a
                  href={ARTICLE_META.reference.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 font-display text-lg font-bold text-[#1D1D1D] hover:text-[#C81E1E] transition-colors"
                >
                  <span>{ARTICLE_META.reference.title}</span>
                  <ExternalLink className="w-4 h-4 shrink-0 text-[#C81E1E]" aria-hidden="true" />
                </a>
                <p className="mt-2 text-xs text-[var(--ink-muted)] break-all" dir="ltr">
                  {ARTICLE_META.reference.url}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                  يُستشهد بهذا الرابط كخلفية دولية عامة حول أهمية الإدماج الرقمي للشباب عالمياً، ولا
                  يعني توثيقاً شخصياً أو تغطية خاصة من الاتحاد الدولي للاتصالات لأي فرد.
                </p>
              </div>

              <div className="rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-bg)] p-5 flex items-start gap-3">
                <Info className="w-4 h-4 text-[#C81E1E] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs sm:text-sm leading-relaxed text-[var(--ink-secondary)] space-y-1">
                  <p className="font-display font-bold text-[#1D1D1D]">نطاق المعاينة التحريرية</p>
                  <p>
                    هذه البوابة «{ARTICLE_META.publicationName}» مساحة معاينة تحريرية مستقلة، وليست
                    مرتبطة بصحيفة مصراوي أو صحيفة الشورى أو أي مؤسسة صحفية أخرى.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Topic directory cards (first topic highlighted as lead) */}
          {topics.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-lg font-bold text-[#1D1D1D] pb-3 border-b border-[var(--line-subtle)] flex items-center justify-between">
                <span>
                  {section.id === 'profile'
                    ? 'السياق التعريفي المرتبط'
                    : section.id === 'references'
                      ? 'المحاور الختامية للتقرير'
                      : `مقالات ومحاور قسم ${section.label}`}
                </span>
                <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
                  {topics.length} موضوعات
                </span>
              </h2>

              <div className="mt-6 space-y-5">
                {topics.map((topic, idx) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => onSelectTopic(topic.id)}
                    className={`w-full text-right rounded-lg border transition-colors cursor-pointer group ${
                      idx === 0
                        ? 'border-[var(--line-strong)] bg-[var(--surface-muted)]/50 hover:border-[#C81E1E] p-6'
                        : 'border-[var(--line-subtle)] bg-[var(--surface-bg)] hover:border-[#C81E1E]/70 hover:bg-[#FDF2F2]/30 p-5'
                    }`}
                  >
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                        <span
                          className={`inline-flex items-center justify-center w-5 h-5 rounded text-[11px] font-bold tabular-nums ${
                            idx === 0
                              ? 'bg-[#C81E1E] text-white'
                              : 'bg-[var(--surface-muted)] text-[var(--ink-muted)]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span>{idx === 0 ? 'المحور الرئيسي' : section.label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{topic.paragraphs.length} فقرات</span>
                      </div>

                      <h3
                        className={`font-display font-bold text-[#1D1D1D] group-hover:text-[#C81E1E] transition-colors leading-snug ${
                          idx === 0 ? 'text-xl sm:text-2xl' : 'text-lg'
                        }`}
                      >
                        {topic.heading}
                      </h3>

                      <p className="font-prose text-sm sm:text-base leading-[1.8] text-[var(--ink-secondary)] line-clamp-3">
                        {topic.paragraphs[0]}
                      </p>

                      <span className="pt-1 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#C81E1E]">
                        <span>اقرأ المحور كاملاً</span>
                        <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Previous / Next Section Pagination */}
      <nav
        aria-label="التنقل بين الأقسام"
        className="mt-10 pt-6 border-t border-[var(--line-strong)] grid grid-cols-1 sm:grid-cols-2 gap-4 print:hidden"
      >
        {prevSection ? (
          <button
            type="button"
            onClick={() => onSelectSection(prevSection.id)}
            className="flex items-center gap-3 p-4 rounded-lg border border-[var(--line-subtle)] hover:border-[#1D1D1D] hover:bg-[var(--surface-muted)]/50 transition-colors text-right cursor-pointer"
          >
            <ArrowRight className="w-4 h-4 text-[#C81E1E] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-xs text-[var(--ink-muted)]">القسم السابق</p>
              <p className="font-display text-sm font-bold text-[#1D1D1D] truncate">
                {prevSection.label}
              </p>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextSection && (
          <button
            type="button"
            onClick={() => onSelectSection(nextSection.id)}
            className="flex items-center justify-end gap-3 p-4 rounded-lg border border-[var(--line-subtle)] hover:border-[#1D1D1D] hover:bg-[var(--surface-muted)]/50 transition-colors text-left cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-xs text-[var(--ink-muted)]">القسم التالي</p>
              <p className="font-display text-sm font-bold text-[#1D1D1D] truncate">
                {nextSection.label}
              </p>
            </div>
            <ArrowLeft className="w-4 h-4 text-[#C81E1E] shrink-0" aria-hidden="true" />
          </button>
        )}
      </nav>
    </article>
  );
}
