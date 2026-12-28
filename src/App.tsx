import { ArrowUp, Check, Copy, ExternalLink, Maximize2, Printer } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArticleSidebar } from './components/ArticleSidebar';
import { EditorialHeader } from './components/EditorialHeader';
import { PhotoLightbox } from './components/PhotoLightbox';
import { ProfileFactCard } from './components/ProfileFactCard';
import { SectionView } from './components/SectionView';
import {
  ARTICLE_LEAD_PARAGRAPHS,
  ARTICLE_META,
  ARTICLE_SECTIONS,
  PROFILE_FACTS,
  SITE_SECTIONS,
  type SiteSectionId,
  TABLE_OF_CONTENTS_ITEMS,
  type TocItem,
} from './data/articleData';

const VALID_SECTION_IDS = new Set<SiteSectionId>(SITE_SECTIONS.map((s) => s.id));

function parseHashRoute(hash: string): { view: SiteSectionId; topicId: string | null } {
  const cleaned = hash.replace(/^#/, '').trim();
  if (!cleaned || cleaned === 'article-top' || cleaned === 'report') {
    return { view: 'report', topicId: null };
  }
  if (cleaned.startsWith('section/')) {
    const [, rawSection, rawTopic] = cleaned.split('/');
    if (rawSection && VALID_SECTION_IDS.has(rawSection as SiteSectionId)) {
      return { view: rawSection as SiteSectionId, topicId: rawTopic || null };
    }
  }
  return { view: 'report', topicId: null };
}

type FontScale = 'sm' | 'md' | 'lg';
type PaperMode = 'crisp' | 'warm';

const FONT_SCALE_CLASS: Record<FontScale, string> = {
  sm: 'text-[16px] leading-[1.9]',
  md: 'text-[18px] leading-[1.95]',
  lg: 'text-[20px] leading-[2.0]',
};

export default function App() {
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [paperMode, setPaperMode] = useState<PaperMode>('crisp');
  const [readingProgress, setReadingProgress] = useState(0);
  const [activeView, setActiveView] = useState<SiteSectionId>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash).view : 'report'
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash).topicId : null
  );
  const [scrollActiveTocId, setScrollActiveTocId] = useState(TABLE_OF_CONTENTS_ITEMS[0].id);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Sync paper mode CSS attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-paper', paperMode === 'warm' ? 'warm' : 'crisp');
  }, [paperMode]);

  // Listen to browser Back/Forward hash navigation
  useEffect(() => {
    const handleRouteChange = () => {
      const next = parseHashRoute(window.location.hash);
      setActiveView(next.view);
      setSelectedTopicId(next.topicId);
    };
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
    return () => {
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  // Track reading progress and active section while scrolling
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setReadingProgress(pct);

      if (activeView === 'report') {
        let current = TABLE_OF_CONTENTS_ITEMS[0].id;
        for (const item of TABLE_OF_CONTENTS_ITEMS) {
          const el = document.getElementById(item.id);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= 160) {
              current = item.id;
            }
          }
        }
        setScrollActiveTocId(current);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeView]);

  const navigateToSection = useCallback((sectionId: SiteSectionId, topicId: string | null = null) => {
    setActiveView(sectionId);
    setSelectedTopicId(topicId);
    const nextHash =
      sectionId === 'report'
        ? '#report'
        : topicId
          ? `#section/${sectionId}/${topicId}`
          : `#section/${sectionId}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectTopic = useCallback(
    (topicId: string | null) => {
      navigateToSection(activeView, topicId);
    },
    [activeView, navigateToSection]
  );

  const handleNavigateToc = useCallback(
    (item: TocItem) => {
      const targetTopic = item.id === 'profile-card' ? null : item.id;
      navigateToSection(item.sectionId, targetTopic);
    },
    [navigateToSection]
  );

  const activeSectionMeta = useMemo(
    () => SITE_SECTIONS.find((s) => s.id === activeView) ?? SITE_SECTIONS[0],
    [activeView]
  );

  const highlightedTocId = useMemo(() => {
    if (activeView === 'report') return scrollActiveTocId;
    if (selectedTopicId) {
      const exactMatch = TABLE_OF_CONTENTS_ITEMS.find((t) => t.id === selectedTopicId);
      if (exactMatch) return exactMatch.id;
    }
    const sectionMatch = TABLE_OF_CONTENTS_ITEMS.find((t) => t.sectionId === activeView);
    return sectionMatch ? sectionMatch.id : scrollActiveTocId;
  }, [activeView, selectedTopicId, scrollActiveTocId]);

  const sectionsBeforeProfile = useMemo(
    () => ARTICLE_SECTIONS.slice(0, ARTICLE_SECTIONS.length - 2),
    []
  );

  const sectionsAfterProfile = useMemo(
    () => ARTICLE_SECTIONS.slice(ARTICLE_SECTIONS.length - 2),
    []
  );

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Fallback ignored cleanly if clipboard permissions are blocked
    }
  }, []);

  const handleCopyFullText = useCallback(async () => {
    const lines: string[] = [
      ARTICLE_META.title,
      ARTICLE_META.kicker,
      '',
      ...ARTICLE_LEAD_PARAGRAPHS,
      '',
      ...sectionsBeforeProfile.flatMap((s) => [`## ${s.heading}`, '', ...s.paragraphs, '']),
      '## ليث رباح الدين مخلف.. بطاقة تعريفية',
      '',
      ...PROFILE_FACTS.map((f) => `${f.label}: ${f.value}`),
      '',
      ...sectionsAfterProfile.flatMap((s) => [`## ${s.heading}`, '', ...s.paragraphs, '']),
      `${ARTICLE_META.reference.label}: ${ARTICLE_META.reference.title}`,
      ARTICLE_META.reference.url,
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2200);
    } catch {
      // Fallback ignored cleanly if clipboard permissions are blocked
    }
  }, [sectionsBeforeProfile, sectionsAfterProfile]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div id="article-top" className="min-h-screen flex flex-col">
      <EditorialHeader
        activeView={activeView}
        readingProgress={readingProgress}
        onSelectSection={(sectionId) => navigateToSection(sectionId)}
        onPrint={handlePrint}
      />

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] gap-8 xl:gap-10 items-start">
          {/* Primary Article or Active Section View */}
          {activeView !== 'report' ? (
            <SectionView
              section={activeSectionMeta}
              selectedTopicId={selectedTopicId}
              fontScaleClass={FONT_SCALE_CLASS[fontScale]}
              imageError={imageError}
              onImageError={() => setImageError(true)}
              onOpenLightbox={() => setLightboxOpen(true)}
              onSelectSection={navigateToSection}
              onSelectTopic={handleSelectTopic}
            />
          ) : (
            <article className="print-only-full bg-[var(--surface-bg)] border border-[var(--line-subtle)] rounded-xl p-6 sm:p-10">
            {/* Editorial Lead Split */}
            <header className="grid grid-cols-1 md:grid-cols-[minmax(0,1.25fr)_minmax(240px,0.75fr)] gap-8 items-stretch pb-8 border-b border-[var(--line-subtle)]">
              <div className="flex flex-col justify-between gap-6">
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-[#C81E1E] tracking-wide mb-3">
                    {ARTICLE_META.kicker}
                  </p>

                  <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold leading-[1.4] text-[var(--ink-primary)] text-balance">
                    {ARTICLE_META.title}
                  </h1>

                  <p className="mt-4 font-prose text-base sm:text-lg leading-[1.8] text-[var(--ink-secondary)]">
                    {ARTICLE_META.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[var(--ink-muted)] pt-4 border-t border-[var(--line-subtle)]">
                  <span className="tabular-nums">{ARTICLE_META.publishDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ARTICLE_META.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>مسودة معاينة</span>
                </div>
              </div>

              {/* Featured Portrait Container */}
              <figure className="flex flex-col h-full">
                <div className="relative flex-1 min-h-[280px] md:min-h-[300px] rounded-lg overflow-hidden bg-[var(--surface-muted)] border border-[var(--line-subtle)] group">
                  {!imageError ? (
                    <>
                      <img
                        src={ARTICLE_META.imageSrc}
                        alt={ARTICLE_META.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setImageError(true)}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <button
                        type="button"
                        onClick={() => setLightboxOpen(true)}
                        aria-label="عرض الصورة بالحجم الكامل"
                        className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-white bg-slate-950/75 hover:bg-slate-950/90 rounded-md transition-colors cursor-pointer print:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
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
            </header>

            {/* Reading Preferences Toolbar */}
            <div className="py-4 border-b border-[var(--line-subtle)] flex flex-wrap items-center justify-between gap-4 print:hidden">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[var(--ink-muted)]">حجم الخط:</span>
                  <div
                    role="group"
                    aria-label="حجم الخط"
                    className="inline-flex items-center p-0.5 bg-[var(--surface-muted)] rounded-md"
                  >
                    {(
                      [
                        { id: 'sm', label: 'صغير' },
                        { id: 'md', label: 'متوسط' },
                        { id: 'lg', label: 'كبير' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFontScale(opt.id)}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                          fontScale === opt.id
                            ? 'bg-[var(--surface-bg)] text-[#C81E1E] shadow-sm'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-[var(--ink-muted)]">الورق:</span>
                  <div
                    role="group"
                    aria-label="نمط خلفية القراءة"
                    className="inline-flex items-center p-0.5 bg-[var(--surface-muted)] rounded-md"
                  >
                    <button
                      type="button"
                      onClick={() => setPaperMode('crisp')}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                        paperMode === 'crisp'
                          ? 'bg-[var(--surface-bg)] text-[#C81E1E] shadow-sm'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      أبيض
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaperMode('warm')}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                        paperMode === 'warm'
                          ? 'bg-[var(--surface-bg)] text-[#C81E1E] shadow-sm'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      دافئ
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-[var(--line-strong)] text-[var(--ink-primary)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#C81E1E]" aria-hidden="true" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>نسخ الرابط</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#C81E1E] text-white hover:bg-[#A61717] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>طباعة</span>
                </button>
              </div>
            </div>

            {/* Article Prose Body */}
            <div className={`font-prose text-[var(--ink-secondary)] mt-8 ${FONT_SCALE_CLASS[fontScale]}`}>
              {/* Lead paragraphs */}
              <div className="space-y-5 max-w-[68ch]">
                {ARTICLE_LEAD_PARAGRAPHS.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className={idx === 0 ? 'text-[var(--ink-primary)] font-medium' : ''}
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* Sections before Profile Card */}
              <div className="mt-10 divide-y divide-[var(--line-subtle)]">
                {sectionsBeforeProfile.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="py-8 scroll-mt-20 first:pt-2"
                  >
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1D1D1D] leading-[1.45] mb-5 text-balance">
                      {section.heading}
                    </h2>
                    <div className="space-y-4 max-w-[68ch]">
                      {section.paragraphs.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>

                    {section.pullQuote && (
                      <blockquote className="my-8 py-6 border-y border-[var(--line-strong)] max-w-[64ch]">
                        <p className="font-prose text-xl sm:text-[22px] leading-[1.75] text-[var(--ink-primary)] text-center font-medium">
                          {section.pullQuote}
                        </p>
                      </blockquote>
                    )}
                  </section>
                ))}
              </div>

              {/* Profile Card */}
              <ProfileFactCard />

              {/* Closing Sections */}
              <div className="divide-y divide-[var(--line-subtle)]">
                {sectionsAfterProfile.map((section) => (
                  <section key={section.id} id={section.id} className="py-8 scroll-mt-20">
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1D1D1D] leading-[1.45] mb-5 text-balance">
                      {section.heading}
                    </h2>
                    <div className="space-y-4 max-w-[68ch]">
                      {section.paragraphs.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              {/* Reference Block */}
              <footer
                id="references"
                className="mt-8 pt-6 border-t border-[var(--line-strong)] scroll-mt-20 font-display"
              >
                <p className="text-xs font-semibold text-[var(--ink-muted)] mb-2">
                  {ARTICLE_META.reference.label}
                </p>
                <a
                  href={ARTICLE_META.reference.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#C81E1E] hover:text-[#A61717] underline underline-offset-4 transition-colors"
                >
                  <span>{ARTICLE_META.reference.title}</span>
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>
                <p className="mt-2 text-xs text-[var(--ink-muted)] break-all" dir="ltr">
                  {ARTICLE_META.reference.url}
                </p>
              </footer>
            </div>
          </article>
          )}

          {/* Editorial Sidebar */}
          <ArticleSidebar
            activeTocId={highlightedTocId}
            copiedLink={copiedLink}
            copiedText={copiedText}
            onNavigateToc={handleNavigateToc}
            onSelectSection={(sectionId) => navigateToSection(sectionId)}
            onCopyLink={handleCopyLink}
            onCopyFullText={handleCopyFullText}
            onPrint={handlePrint}
            onOpenLightbox={() => setLightboxOpen(true)}
          />
        </div>
      </main>

      {/* Formal Editorial Footer */}
      <footer className="border-t-4 border-[#C81E1E] bg-[#111111] text-white/85 mt-12 print:hidden">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-xs">
          <nav
            aria-label="أقسام التقرير في التذييل"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 pb-5 border-b border-white/10"
          >
            {SITE_SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => navigateToSection(section.id)}
                className={`transition-colors cursor-pointer whitespace-nowrap ${
                  activeView === section.id
                    ? 'text-[#FCA5A5] font-semibold'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {section.label}
              </button>
            ))}
          </nav>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <p className="font-display font-bold text-lg text-white">
                {ARTICLE_META.publicationName}
              </p>
              <p className="text-white/75">
                مسودة معاينة لخبر تحريري مستقل · غير منشور رسمياً ولا يمثل صحيفة مصراوي أو الشورى أو
                أي مؤسسة إعلامية.
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-white/25 text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>العودة للأعلى</span>
            </button>
          </div>
        </div>
      </footer>

      <PhotoLightbox
        isOpen={lightboxOpen}
        src={ARTICLE_META.imageSrc}
        alt={ARTICLE_META.imageAlt}
        caption={ARTICLE_META.imageCaption}
        onClose={() => setLightboxOpen(false)}
      />
    </div>
  );
}
