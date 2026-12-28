import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CreditCard,
  Minus,
  Package,
  Plus,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Truck,
} from 'lucide-react';
import { PAYMENT_OPTIONS, SHOP_PRODUCTS, ShopProduct } from '../../data/shopData';
import { SmartImage } from '../ui/SmartImage';
import { useLanguage } from '../../i18n';

interface ProductDetailViewProps {
  product: ShopProduct;
  currency: 'fcfa' | 'eur';
  onChangeCurrency: (currency: 'fcfa' | 'eur') => void;
  totalCartItems: number;
  onBack: () => void;
  onOpenCart: () => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (productId: string, qty: number, variant?: string) => void;
}

export function ProductDetailView({
  product,
  currency,
  onChangeCurrency,
  totalCartItems,
  onBack,
  onOpenCart,
  onSelectProduct,
  onAddToCart,
}: ProductDetailViewProps) {
  const { lang } = useLanguage();
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);

  const initialSelections = useMemo(() => {
    const map: Record<string, string> = {};
    (product.options || []).forEach((group) => {
      if (group.choices.length > 0) {
        map[group.id] = group.choices[0].value;
      }
    });
    return map;
  }, [product]);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(initialSelections);

  useEffect(() => {
    setQty(1);
    setSelectedOptions(initialSelections);
    setCopied(false);
  }, [product.id, initialSelections]);

  const formatPrice = (eur: number, fcfa: number) =>
    currency === 'fcfa'
      ? `${fcfa.toLocaleString('fr-FR')} FCFA`
      : `${eur.toLocaleString('fr-FR')} €`;

  const variantSummary = useMemo(() => {
    if (!product.options || product.options.length === 0) return undefined;
    return product.options
      .map((group) => {
        const val = selectedOptions[group.id];
        const found = group.choices.find((c) => c.value === val);
        return found ? (lang === 'en' ? found.labelEn : found.labelFr) : val;
      })
      .filter(Boolean)
      .join(' · ');
  }, [product.options, selectedOptions, lang]);

  const relatedProducts = useMemo(
    () =>
      product.relatedIds
        .map((id) => SHOP_PRODUCTS.find((p) => p.id === id))
        .filter(Boolean) as ShopProduct[],
    [product.relatedIds]
  );

  const handleShare = async () => {
    try {
      const shareUrl = `${window.location.origin}${window.location.pathname}#golfshop-${product.id}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const title = lang === 'en' ? product.nameEn : product.nameFr;
  const description = lang === 'en' ? product.longDescEn : product.longDescFr;
  const inBox = lang === 'en' ? product.inBoxEn : product.inBoxFr;
  const careText = lang === 'en' ? product.careEn : product.careFr;

  return (
    <div className="bg-[#E7EEE6] pb-24 md:pb-20">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Barre de retour + devise + panier */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[42px] px-4 rounded-full bg-white border border-[#B8C7BC] hover:bg-[#DCEBE1] text-[#092817] text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'en' ? 'Back to GolfShop' : 'Retour au GolfShop'}</span>
          </button>

          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-full bg-white border border-[#B8C7BC] p-1">
              {(['fcfa', 'eur'] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => onChangeCurrency(cur)}
                  className={`min-h-[34px] px-3.5 rounded-full text-xs font-extrabold uppercase cursor-pointer transition-colors ${
                    currency === cur ? 'bg-[#092817] text-white' : 'text-[#092817] hover:bg-[#E7EEE6]'
                  }`}
                >
                  {cur}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              className="min-h-[42px] px-4 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>
                {lang === 'en' ? 'Cart' : 'Panier'} ({totalCartItems})
              </span>
            </button>
          </div>
        </div>

        {/* Fil d'Ariane */}
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-[#37473E] mb-4 flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={onBack} className="hover:text-[#092817] underline-offset-2 hover:underline cursor-pointer">
            GolfShop
          </button>
          <span aria-hidden="true">/</span>
          <span>{product.category}</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#092817] font-bold truncate max-w-[260px] sm:max-w-none">{title}</span>
        </nav>

        {/* Fiche principale 2 colonnes */}
        <section className="bento-card rounded-[28px] overflow-hidden p-4 sm:p-7 lg:p-8 mb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
            {/* Visuel studio */}
            <div className="lg:col-span-6 space-y-3">
              <div className="relative rounded-3xl overflow-hidden bg-[#EBF0EA] border border-[#C6D3C9]">
                <SmartImage
                  src={product.image}
                  alt={title}
                  containerClassName="aspect-[4/3] w-full"
                  fallbackTitle={product.brand}
                />
                {(product.badgeFr || product.badgeEn) && (
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#092817] text-white text-xs font-bold">
                    {lang === 'en' ? product.badgeEn : product.badgeFr}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-2xl bg-[#F4F7F3] border border-[#C6D3C9] p-3">
                  <Package className="h-4 w-4 text-[#165335] mx-auto mb-1" aria-hidden="true" />
                  <p className="text-[11px] font-bold text-[#092817]">
                    {lang === 'en' ? 'Stock ready' : 'En stock'}
                  </p>
                  <p className="text-[11px] font-semibold text-[#37473E] tabular-nums">
                    {product.stock} {lang === 'en' ? 'units' : 'unités'}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F4F7F3] border border-[#C6D3C9] p-3">
                  <Truck className="h-4 w-4 text-[#165335] mx-auto mb-1" aria-hidden="true" />
                  <p className="text-[11px] font-bold text-[#092817]">
                    {lang === 'en' ? 'Club pickup' : 'Retrait club'}
                  </p>
                  <p className="text-[11px] font-semibold text-[#37473E]">
                    {lang === 'en' ? 'Free' : 'Gratuit'}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F4F7F3] border border-[#C6D3C9] p-3">
                  <ShieldCheck className="h-4 w-4 text-[#165335] mx-auto mb-1" aria-hidden="true" />
                  <p className="text-[11px] font-bold text-[#092817]">
                    {lang === 'en' ? 'African pay' : 'Paiement local'}
                  </p>
                  <p className="text-[11px] font-semibold text-[#37473E]">
                    {lang === 'en' ? '8 methods' : '8 moyens'}
                  </p>
                </div>
              </div>
            </div>

            {/* Détails & achat */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#165335]">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#37473E] font-semibold">Réf. {product.sku}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#092817] leading-tight mt-2">
                {title}
              </h1>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <p className="text-3xl sm:text-4xl font-extrabold text-[#092817] tabular-nums">
                  {formatPrice(product.priceEur, product.priceFcfa)}
                </p>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DCEBE1] text-[#092817] text-xs font-bold">
                  <Check className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                  {product.stock} {lang === 'en' ? 'available' : 'disponibles'}
                </span>
              </div>

              <p className="text-sm sm:text-[15px] text-[#2F3E35] leading-relaxed mt-4">
                {description}
              </p>

              {/* Sélecteurs de variantes */}
              {product.options && product.options.length > 0 && (
                <div className="mt-6 space-y-4">
                  {product.options.map((group) => (
                    <div key={group.id}>
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#092817] mb-2">
                        {lang === 'en' ? group.labelEn : group.labelFr}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {group.choices.map((choice) => {
                          const active = selectedOptions[group.id] === choice.value;
                          return (
                            <button
                              key={choice.value}
                              type="button"
                              onClick={() =>
                                setSelectedOptions((prev) => ({
                                  ...prev,
                                  [group.id]: choice.value,
                                }))
                              }
                              className={`min-h-[40px] px-4 rounded-full text-xs sm:text-sm font-bold border cursor-pointer transition-colors ${
                                active
                                  ? 'bg-[#092817] border-[#092817] text-white'
                                  : 'bg-[#F4F7F3] border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
                              }`}
                            >
                              {lang === 'en' ? choice.labelEn : choice.labelFr}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Quantité + Ajouter au panier + Partager */}
              <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="inline-flex items-center justify-between sm:justify-start rounded-full bg-[#F4F7F3] border border-[#B8C7BC] p-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label={lang === 'en' ? 'Decrease quantity' : 'Diminuer la quantité'}
                    className="h-10 w-10 rounded-full hover:bg-white text-[#092817] flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="w-10 text-center text-sm font-extrabold text-[#092817] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                    aria-label={lang === 'en' ? 'Increase quantity' : 'Augmenter la quantité'}
                    className="h-10 w-10 rounded-full hover:bg-white text-[#092817] flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToCart(product.id, qty, variantSummary)}
                  className="flex-1 min-h-[48px] px-6 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {lang === 'en' ? 'Add to cart' : 'Ajouter au panier'} ·{' '}
                    {formatPrice(product.priceEur * qty, product.priceFcfa * qty)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label={lang === 'en' ? 'Share product' : 'Partager l’article'}
                  className="min-h-[48px] px-4 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] hover:bg-[#DCEBE1] text-[#092817] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#165335]" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Copied' : 'Lien copié'}</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                      <span>{lang === 'en' ? 'Share' : 'Partager'}</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs font-semibold text-[#37473E] mt-3">
                {lang === 'en'
                  ? 'Promo code AFRIC10 (-10%) in cart · Demo storefront preview, no real payment charged.'
                  : 'Code promo AFRIC10 (-10 %) dans le panier · Aperçu boutique (aucun paiement réel débité).'}
              </p>

              {/* Réassurance paiements Afrique & diaspora */}
              <div className="mt-6 rounded-2xl bg-[#F4F7F3] border border-[#B8C7BC] p-4">
                <p className="text-xs font-extrabold text-[#092817] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#165335]" aria-hidden="true" />
                  <span>
                    {lang === 'en'
                      ? 'Accepted payment methods'
                      : 'Moyens de paiement acceptés'}
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PAYMENT_OPTIONS.map((p) => (
                    <span
                      key={p.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#BCCAC0] text-[11px] font-bold text-[#092817]"
                    >
                      {p.kind === 'card' ? (
                        <CreditCard className="h-3 w-3 text-[#165335]" aria-hidden="true" />
                      ) : (
                        <Smartphone className="h-3 w-3 text-[#B33F0B]" aria-hidden="true" />
                      )}
                      <span>{p.name}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Caractéristiques techniques + Contenu du coffret / Entretien */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-8">
          <div className="lg:col-span-7 bento-card rounded-3xl p-5 sm:p-6">
            <h2 className="text-lg font-extrabold text-[#092817] mb-4">
              {lang === 'en' ? 'Technical specifications' : 'Caractéristiques techniques'}
            </h2>
            <dl className="divide-y divide-[#D6E0D8]">
              {product.specs.map((spec) => (
                <div
                  key={spec.labelFr}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
                >
                  <dt className="font-semibold text-[#37473E]">
                    {lang === 'en' ? spec.labelEn : spec.labelFr}
                  </dt>
                  <dd className="font-extrabold text-[#092817] sm:text-right">
                    {lang === 'en' ? spec.valueEn : spec.valueFr}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5 bento-card rounded-3xl p-5 sm:p-6 flex flex-col gap-5">
            <div>
              <h2 className="text-lg font-extrabold text-[#092817] mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#B33F0B]" aria-hidden="true" />
                <span>{lang === 'en' ? 'What’s included' : 'Ce qui est inclus'}</span>
              </h2>
              <ul className="space-y-2">
                {inBox.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-[#2F3E35]">
                    <Check className="h-4 w-4 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#D6E0D8]">
              <h3 className="text-xs font-extrabold text-[#092817] uppercase tracking-wider mb-1.5">
                {lang === 'en' ? 'Care & advice' : 'Entretien & conseil terrain'}
              </h3>
              <p className="text-sm text-[#37473E] leading-relaxed">{careText}</p>
            </div>
          </div>
        </section>

        {/* Produits complémentaires */}
        {relatedProducts.length > 0 && (
          <section>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#092817]">
                {lang === 'en' ? 'You may also like' : 'À découvrir aussi'}
              </h2>
              <button
                type="button"
                onClick={onBack}
                className="text-xs font-extrabold text-[#165335] hover:text-[#092817] underline-offset-2 hover:underline cursor-pointer"
              >
                {lang === 'en' ? 'View full catalog' : 'Voir tout le catalogue'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProducts.map((rel) => (
                <article
                  key={rel.id}
                  className="bento-card rounded-3xl overflow-hidden flex flex-col hover:border-[#165335] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(rel.id)}
                    className="relative block text-left w-full cursor-pointer group bg-[#EBF0EA]"
                  >
                    <SmartImage
                      src={rel.image}
                      alt={lang === 'en' ? rel.nameEn : rel.nameFr}
                      containerClassName="aspect-[4/3] w-full"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      fallbackTitle={rel.brand}
                    />
                  </button>
                  <div className="p-4 flex-1 flex flex-col">
                    <p className="text-[11px] font-extrabold text-[#165335] uppercase tracking-wider">
                      {rel.category}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(rel.id)}
                      className="text-left mt-1 cursor-pointer"
                    >
                      <h3 className="text-base font-extrabold text-[#092817] hover:text-[#165335] leading-snug transition-colors">
                        {lang === 'en' ? rel.nameEn : rel.nameFr}
                      </h3>
                    </button>
                    <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                      <p className="text-base font-extrabold text-[#092817] tabular-nums">
                        {formatPrice(rel.priceEur, rel.priceFcfa)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(rel.id)}
                        className="min-h-[38px] px-3.5 rounded-full bg-[#092817] hover:bg-[#165335] text-white text-xs font-bold cursor-pointer transition-colors"
                      >
                        {lang === 'en' ? 'View' : 'Voir le détail'}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
