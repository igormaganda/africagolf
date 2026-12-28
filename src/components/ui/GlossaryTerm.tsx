import { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { GLOSSARY } from '../../data/africgolfData';

interface GlossaryTermProps {
  glossaryKey: string;
  label?: string;
  variant?: 'inline' | 'subtle';
}

export function GlossaryTerm({ glossaryKey, label, variant = 'inline' }: GlossaryTermProps) {
  const [open, setOpen] = useState(false);
  const entry = GLOSSARY[glossaryKey];

  if (!entry) {
    return <span>{label || glossaryKey}</span>;
  }

  return (
    <span className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onBlur={() => setTimeout(() => setOpen(false), 180)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1 underline decoration-dotted underline-offset-4 transition-colors cursor-pointer ${
          variant === 'subtle'
            ? 'text-current decoration-[#B33F0B]/70 hover:text-[#923107]'
            : 'text-[#165335] decoration-[#165335]/60 hover:text-[#092817] font-semibold'
        }`}
      >
        <span>{label || entry.term}</span>
        <HelpCircle className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
      </button>

      {open && (
        <span
          role="dialog"
          aria-label={`Définition terrain : ${entry.term}`}
          className="absolute left-0 sm:left-1/2 sm:-translate-x-1/2 bottom-full mb-2 z-50 w-72 max-w-[85vw] rounded-2xl bg-[#092817] text-white p-4 text-left shadow-xl border border-white/10"
        >
          <span className="flex items-start justify-between gap-2 mb-1">
            <span className="text-sm font-bold text-white">
              {entry.term}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
              }}
              aria-label="Fermer la définition"
              className="text-[#F7F4EC]/70 hover:text-[#F7F4EC] p-0.5 -m-0.5"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </span>
          <span className="block text-xs leading-relaxed text-[#F7F4EC]/95">
            {entry.shortDef}
          </span>
          <span className="block text-xs leading-relaxed text-[#F7F4EC]/75 mt-1.5 pt-1.5 border-t border-[#F7F4EC]/15">
            Sur le terrain : {entry.fieldTip}
          </span>
        </span>
      )}
    </span>
  );
}
