import { Calendar, Menu, Printer, X } from 'lucide-react';
import { useState } from 'react';
import { ARTICLE_META, SITE_SECTIONS, type SiteSectionId } from '../data/articleData';

interface EditorialHeaderProps {
  activeView: SiteSectionId;
  readingProgress: number;
  onSelectSection: (sectionId: SiteSectionId) => void;
  onPrint: () => void;
}

export function EditorialHeader({
  activeView,
  readingProgress,
  onSelectSection,
  onPrint,
}: EditorialHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: SiteSectionId) => {
    setMobileMenuOpen(false);
    onSelectSection(sectionId);
  };

  return (
    <>
      {/* Top date strip */}
      <div className="bg-[#111111] text-white/90 text-xs print:hidden">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 text-[#C81E1E]" aria-hidden="true" />
            <span className="tabular-nums">{ARTICLE_META.publishDate}</span>
          </div>
          <span className="truncate text-white/80">
            مسودة معاينة تحريرية مستقلة · لا تمثل مصراوي أو الشورى
          </span>
        </div>
      </div>

      {/* Clean formal masthead */}
      <div className="bg-[var(--surface-bg)] border-b border-[var(--line-subtle)] print:hidden">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-baseline justify-between gap-4">
          <button
            type="button"
            onClick={() => handleNavClick('report')}
            className="shrink-0 text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E1E] rounded"
          >
            <span className="block font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1D1D1D] leading-none">
              {ARTICLE_META.publicationName}
            </span>
          </button>
          <p className="hidden sm:block text-xs sm:text-sm text-[var(--ink-muted)]">
            {ARTICLE_META.kicker}
          </p>
        </div>
      </div>

      {/* Compact sticky charcoal navigation bar */}
      <header className="sticky top-0 z-40 bg-[#1D1D1D] text-white shadow-sm print:hidden">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => handleNavClick('report')}
            className="font-display text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 md:hidden cursor-pointer"
          >
            {ARTICLE_META.publicationName}
          </button>

          <nav
            aria-label="أقسام الموقع"
            className="hidden md:flex items-center gap-0.5 h-full text-sm font-medium"
          >
            {SITE_SECTIONS.map((section) => {
              const isActive = activeView === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => handleNavClick(section.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`h-full inline-flex items-center px-3.5 lg:px-4 whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C81E1E] ${
                    isActive
                      ? 'bg-[#C81E1E] text-white font-semibold'
                      : 'text-white/95 hover:bg-[#111111] hover:text-white'
                  }`}
                >
                  {section.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onPrint}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#1D1D1D] bg-white hover:bg-[#FDF2F2] rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E1E]"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>طباعة</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded text-white hover:bg-[#111111] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E1E]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Reading progress indicator */}
        <div className="h-[3px] w-full bg-[#111111]" aria-hidden="true">
          <div
            className="h-full bg-[#C81E1E] origin-right transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${readingProgress / 100})` }}
          />
        </div>

        {/* Mobile navigation drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#111111] border-t border-white/10 px-4 py-3">
            <nav aria-label="قائمة الجوال" className="flex flex-col divide-y divide-white/10">
              {SITE_SECTIONS.map((section) => {
                const isActive = activeView === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => handleNavClick(section.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`py-3 px-2 text-right text-sm font-medium transition-colors cursor-pointer flex items-center justify-between ${
                      isActive ? 'text-[#FCA5A5] font-semibold' : 'text-white/95 hover:text-[#FCA5A5]'
                    }`}
                  >
                    <span>{section.label}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C81E1E]" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onPrint();
                }}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#C81E1E] hover:bg-[#A61717] rounded transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>طباعة التقرير</span>
              </button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
