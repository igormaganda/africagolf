import { FormEvent, useEffect, useState } from 'react';
import { MessageSquarePlus, ShieldCheck, Star } from 'lucide-react';
import { useLanguage } from '../../i18n';

export interface ReviewItem {
  id: string;
  targetId: string;
  author: string;
  handicap: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  dateLabel: string;
  verifiedPlayer: boolean;
}

const STORAGE_REVIEWS = 'africgolf_reviews_v1';

const SEED_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-seed-1',
    targetId: 'ivoire-golf-club',
    author: 'Stéphane B.',
    handicap: 'Index 16',
    rating: 5,
    comment:
      'Fairways verdoyants dès 7h00, caddies très fins connaisseurs des pentes du 9 et du 18. Départ matinal vivement conseillé.',
    dateLabel: '12 janv.',
    verifiedPlayer: true,
  },
  {
    id: 'rev-seed-2',
    targetId: 'royal-golf-dar-es-salam',
    author: 'Amina E.',
    handicap: 'Index 11',
    rating: 5,
    comment:
      'Le Parcours Rouge reste une référence absolue du continent : arbres centenaires, greens rapides et accueil irréprochable.',
    dateLabel: '05 janv.',
    verifiedPlayer: true,
  },
  {
    id: 'rev-seed-3',
    targetId: 'golf-des-almadies-dakar',
    author: 'Cheikh D.',
    handicap: 'Index 21',
    rating: 4,
    comment:
      'Ambiance océanique exceptionnelle et brise technique sur les derniers trous. Parfait pour travailler les balles basses.',
    dateLabel: '03 janv.',
    verifiedPlayer: true,
  },
];

function loadAllReviews(): ReviewItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_REVIEWS);
    return raw ? (JSON.parse(raw) as ReviewItem[]) : SEED_REVIEWS;
  } catch {
    return SEED_REVIEWS;
  }
}

interface VerifiedReviewsSectionProps {
  targetId: string;
  targetName: string;
}

export function VerifiedReviewsSection({ targetId, targetName }: VerifiedReviewsSectionProps) {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const [allReviews, setAllReviews] = useState<ReviewItem[]>(loadAllReviews);
  const [author, setAuthor] = useState('');
  const [handicap, setHandicap] = useState('');
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_REVIEWS, JSON.stringify(allReviews));
    } catch {
      // Ignore quota errors
    }
  }, [allReviews]);

  const reviews = allReviews.filter((r) => r.targetId === targetId);
  const avg =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;
    const newItem: ReviewItem = {
      id: `rev-${Date.now()}`,
      targetId,
      author: author.trim(),
      handicap: handicap.trim() || (isEn ? 'Golfer' : 'Joueur local'),
      rating,
      comment: comment.trim(),
      dateLabel: new Date().toLocaleDateString(isEn ? 'en-GB' : 'fr-FR', {
        day: '2-digit',
        month: 'short',
      }),
      verifiedPlayer: true,
    };
    setAllReviews((prev) => [newItem, ...prev]);
    setAuthor('');
    setHandicap('');
    setComment('');
    setRating(5);
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <section className="bento-card rounded-3xl p-6 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#BCCAC0]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#165335]">
            {isEn ? 'Player feedback' : 'Retours de la communauté'}
          </p>
          <h2 className="text-xl font-extrabold text-[#092817] mt-0.5">
            {isEn ? `Reviews — ${targetName}` : `Avis vérifiés — ${targetName}`}
          </h2>
        </div>
        {avg && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F2F6F3] border border-[#DCE5DD] px-3.5 py-1.5 text-sm font-extrabold text-[#092817]">
            <Star className="h-4 w-4 fill-[#B33F0B] text-[#B33F0B]" aria-hidden="true" />
            <span className="v2-mono">{avg} / 5</span>
            <span className="text-xs font-medium text-[#55665C]">({reviews.length})</span>
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="text-sm text-[#37473E]">
          {isEn
            ? 'No reviews yet. Be the first golfer to share your experience!'
            : 'Aucun avis pour le moment. Soyez le premier joueur à partager votre retour !'}
        </p>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl bg-[#F2F6F3] border border-[#DCE5DD] p-4 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-extrabold text-[#092817]">{rev.author}</span>
                  <span className="text-[#55665C]">· {rev.handicap}</span>
                  {rev.verifiedPlayer && (
                    <span className="inline-flex items-center gap-1 text-[#165335] font-semibold">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {isEn ? 'Verified' : 'Vérifié'}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-0.5" aria-label={`${rev.rating} sur 5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`h-3.5 w-3.5 ${
                        n <= rev.rating
                          ? 'fill-[#B33F0B] text-[#B33F0B]'
                          : 'text-[#C6D1CA]'
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-1.5 text-[11px] text-[#55665C]">{rev.dateLabel}</span>
                </div>
              </div>
              <p className="text-sm text-[#0F1F16] leading-relaxed">{rev.comment}</p>
            </article>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="pt-4 border-t border-[#E6ECE7] space-y-3">
        <p className="text-xs font-bold text-[#092817] flex items-center gap-1.5">
          <MessageSquarePlus className="h-4 w-4 text-[#B33F0B]" aria-hidden="true" />
          <span>{isEn ? 'Share your round feedback' : 'Partager un avis de joueur'}</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="text"
            required
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder={isEn ? 'Your name*' : 'Votre prénom*'}
            className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-xs"
          />
          <input
            type="text"
            value={handicap}
            onChange={(e) => setHandicap(e.target.value)}
            placeholder={isEn ? 'Index (e.g. 18)' : 'Index (ex. 18)'}
            className="min-h-[40px] px-3 rounded-xl bg-white border border-[#DCE5DD] text-xs"
          />
          <div className="flex items-center gap-1 rounded-xl bg-white border border-[#DCE5DD] px-3 min-h-[40px]">
            <span className="text-[11px] text-[#55665C] mr-1">{isEn ? 'Rating:' : 'Note :'}</span>
            {([1, 2, 3, 4, 5] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className="cursor-pointer p-0.5"
                aria-label={`${n} étoiles`}
              >
                <Star
                  className={`h-4 w-4 ${
                    n <= rating ? 'fill-[#B33F0B] text-[#B33F0B]' : 'text-[#C6D1CA]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
        <textarea
          rows={2}
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={
            isEn
              ? 'Condition of greens, pace of play, caddie tips...'
              : 'Qualité des greens, rythme de jeu, accueil, conseils caddie...'
          }
          className="w-full p-3 rounded-xl bg-white border border-[#DCE5DD] text-xs"
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="min-h-[38px] px-5 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            {isEn ? 'Publish review' : 'Publier mon avis'}
          </button>
          {submitted && (
            <span className="text-xs font-bold text-[#165335]">
              {isEn ? 'Review saved!' : 'Avis publié localement !'}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
