import { X } from 'lucide-react';
import { useEffect } from 'react';

interface PhotoLightboxProps {
  isOpen: boolean;
  src: string;
  alt: string;
  caption: string;
  onClose: () => void;
}

export function PhotoLightbox({ isOpen, src, alt, caption, onClose }: PhotoLightboxProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 sm:p-8 print:hidden"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="relative max-w-2xl w-full flex flex-col items-center gap-4"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق عرض الصورة"
          className="self-end inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-white/10 hover:bg-white/20 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>إغلاق</span>
        </button>

        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className="max-h-[78vh] w-auto rounded-lg object-contain bg-slate-900"
        />

        <p className="text-sm text-slate-200 text-center max-w-lg leading-relaxed">{caption}</p>
      </div>
    </div>
  );
}
