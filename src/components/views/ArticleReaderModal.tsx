import { useEffect, useState } from 'react';
import { ArrowRight, Bookmark, Check, Share2, X } from 'lucide-react';
import { Article } from '../../types';
import { SmartImage } from '../ui/SmartImage';
import { GlossaryTerm } from '../ui/GlossaryTerm';

interface ArticleReaderModalProps {
  article: Article | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (articleId: string) => void;
  nextArticle?: Article;
  onOpenArticle: (article: Article) => void;
}

export function ArticleReaderModal({
  article,
  onClose,
  isSaved,
  onToggleSave,
  nextArticle,
  onOpenArticle,
}: ArticleReaderModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!article) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  const handleShare = () => {
    const shareText = `${article.title} — AfricaGolf`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#092817]/60 backdrop-blur-[2px] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-reader-title"
      onClick={onClose}
    >
      <div
        className="mx-auto max-w-3xl bg-white min-h-screen sm:min-h-0 sm:my-8 sm:rounded-3xl shadow-2xl border border-[#BCCAC0] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-[#BCCAC0] px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
          <div className="text-xs text-[#37473E] flex items-center gap-2 truncate">
            <span className={`font-bold ${article.isSponsored ? 'text-[#B33F0B]' : 'text-[#165335]'}`}>
              {article.isSponsored ? 'Contenu partenaire' : article.rubrique}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{article.readTime}</span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(article.id)}
              aria-label={isSaved ? 'Retirer des favoris' : 'Enregistrer'}
              className={`min-h-[40px] px-3 flex items-center gap-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                isSaved
                  ? 'text-[#092817] bg-[#DCEBE1]'
                  : 'text-[#37473E] hover:bg-[#E7EEE6] hover:text-[#092817]'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              <span className="hidden sm:inline">{isSaved ? 'Enregistré' : 'Enregistrer'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Partager"
              className="min-h-[40px] px-3 flex items-center gap-1.5 text-xs font-semibold rounded-full text-[#37473E] hover:bg-[#E7EEE6] hover:text-[#092817] transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="h-4 w-4 text-[#165335]" aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{copied ? 'Copié' : 'Partager'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer l’article"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#0F1F16] hover:bg-[#E7EEE6] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <article className="px-5 sm:px-10 py-8 sm:py-10">
          <header className="max-w-2xl">
            <p className="text-xs text-[#37473E] mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{article.location}</span>
              <span aria-hidden="true">·</span>
              <span>{article.publishedAt}</span>
              {article.isSponsored && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#B33F0B]">
                    Publi-rédactionnel{article.partnerName ? ` — ${article.partnerName}` : ''}
                  </span>
                </>
              )}
            </p>
            <h1
              id="article-reader-title"
              className="text-3xl sm:text-4xl font-extrabold text-[#092817] leading-[1.12]"
            >
              {article.title}
            </h1>
            <p className="text-base text-[#37473E] leading-relaxed mt-4">{article.subtitle}</p>
            <div className="mt-5 pt-4 border-t border-[#BCCAC0] text-sm text-[#0F1F16] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-bold text-[#092817]">{article.author}</span>
              <span className="text-[#37473E]" aria-hidden="true">·</span>
              <span className="text-[#37473E]">{article.authorRole}</span>
            </div>
          </header>

          <figure className="mt-8">
            <SmartImage
              src={article.image}
              alt={article.imageAlt}
              loading="eager"
              containerClassName="aspect-[16/10] w-full rounded-2xl"
              fallbackTitle={article.title}
            />
            <figcaption className="mt-2.5 text-xs text-[#37473E] font-serif-editorial italic">
              {article.imageCaption}
            </figcaption>
          </figure>

          <div className="mt-8 max-w-2xl space-y-5 text-[15.5px] leading-[1.78] text-[#0F1F16]">
            {article.paragraphs.map((paragraph, idx) => (
              <p key={idx} className={idx === 0 ? 'drop-cap' : ''}>
                {paragraph.text}
                {paragraph.glossaryKey && (
                  <>
                    {' '}
                    <span className="inline-block text-sm">
                      (Terme de terrain : <GlossaryTerm glossaryKey={paragraph.glossaryKey} />)
                    </span>
                  </>
                )}
              </p>
            ))}

            <blockquote className="my-8 py-6 border-y border-[#BCCAC0] font-serif-editorial italic text-xl sm:text-2xl text-[#092817] leading-snug">
              {article.pullQuote}
            </blockquote>

            <p className="text-sm text-[#37473E]">
              Chaque jeudi matin dans la lettre AfricaGolf : un récit de terrain, une fiche club
              vérifiée et les dates clés du week-end.
            </p>
          </div>

          {nextArticle && (
            <div className="mt-10 pt-6 border-t border-[#BCCAC0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#37473E] mb-1">Lire ensuite</p>
                <p className="text-lg font-extrabold text-[#092817]">{nextArticle.title}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenArticle(nextArticle)}
                className="min-h-[44px] px-5 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Lire</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
