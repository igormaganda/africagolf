import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  PAYMENT_OPTIONS,
  SHOP_CATEGORIES,
  SHOP_PRODUCTS,
  ShopCategory,
  ShopProduct,
} from '../../data/shopData';
import { SmartImage } from '../../components/ui/SmartImage';
import { useLanguage } from '../../i18n';

interface CartItem {
  productId: string;
  qty: number;
  variant?: string;
}

const STORAGE_CART_KEY = 'africgolf_cart_v1';
const getCartKey = (productId: string, variant?: string) => `${productId}::${variant || ''}`;

export function V2ShopView() {
  const { lang } = useLanguage();
  const [currency, setCurrency] = useState<'fcfa' | 'eur'>('fcfa');
  const [category, setCategory] = useState<'Tous' | ShopCategory>('Tous');
  const [brand, setBrand] = useState('Toutes');
  const [sortBy, setSortBy] = useState<'featured' | 'priceAsc' | 'priceDesc'>('featured');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [variantMap, setVariantMap] = useState<Record<string, string>>({});

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [step, setStep] = useState<'cart' | 'pay' | 'done'>('cart');
  const [paymentId, setPaymentId] = useState('cinetpay');
  const [delivery, setDelivery] = useState<'club' | 'city' | 'diaspora'>('club');
  const [promo, setPromo] = useState('');
  const [promoOk, setPromoOk] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [orderRef, setOrderRef] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  const format = (eur: number, fcfa: number) =>
    currency === 'fcfa' ? `${fcfa.toLocaleString('fr-FR')} FCFA` : `${eur} €`;

  const brands = useMemo(() => Array.from(new Set(SHOP_PRODUCTS.map((p) => p.brand))), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SHOP_PRODUCTS.filter((p) => {
      if (category !== 'Tous' && p.category !== category) return false;
      if (brand !== 'Toutes' && p.brand !== brand) return false;
      if (!q) return true;
      return (
        p.nameFr.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'priceAsc') return a.priceEur - b.priceEur;
      if (sortBy === 'priceDesc') return b.priceEur - a.priceEur;
      return Number(Boolean(b.badgeFr)) - Number(Boolean(a.badgeFr));
    });
  }, [category, brand, sortBy, query]);

  const selectedProduct: ShopProduct | null = useMemo(
    () => SHOP_PRODUCTS.find((p) => p.id === selectedId) || null,
    [selectedId]
  );

  useEffect(() => {
    if (!selectedProduct) return;
    const defaults: Record<string, string> = {};
    (selectedProduct.options || []).forEach((g) => {
      if (g.choices[0]) defaults[g.id] = g.choices[0].value;
    });
    setVariantMap(defaults);
    setDetailQty(1);
  }, [selectedProduct]);

  const cartDetails = useMemo(
    () =>
      cart
        .map((it) => {
          const p = SHOP_PRODUCTS.find((x) => x.id === it.productId);
          return p ? { ...it, product: p } : null;
        })
        .filter(Boolean) as { productId: string; qty: number; variant?: string; product: ShopProduct }[],
    [cart]
  );

  const totalItems = cart.reduce((a, b) => a + b.qty, 0);
  const subEur = cartDetails.reduce((a, b) => a + b.product.priceEur * b.qty, 0);
  const subFcfa = cartDetails.reduce((a, b) => a + b.product.priceFcfa * b.qty, 0);
  const shipEur = totalItems === 0 ? 0 : delivery === 'club' ? 0 : delivery === 'city' ? 6 : 18;
  const shipFcfa = totalItems === 0 ? 0 : delivery === 'club' ? 0 : delivery === 'city' ? 4000 : 12000;
  const totalEur = Math.round(subEur * (promoOk ? 0.9 : 1)) + shipEur;
  const totalFcfa = Math.round(subFcfa * (promoOk ? 0.9 : 1)) + shipFcfa;

  const addToCart = (productId: string, qty = 1, variant?: string) => {
    const key = getCartKey(productId, variant);
    setCart((prev) => {
      const hit = prev.find((i) => getCartKey(i.productId, i.variant) === key);
      if (hit) {
        return prev.map((i) =>
          getCartKey(i.productId, i.variant) === key ? { ...i, qty: i.qty + qty } : i
        );
      }
      return [...prev, { productId, qty, variant }];
    });
    setStep('cart');
    setCartOpen(true);
  };

  const updateQty = (productId: string, delta: number, variant?: string) => {
    const key = getCartKey(productId, variant);
    setCart((prev) =>
      prev
        .map((i) => (getCartKey(i.productId, i.variant) === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const confirmOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;
    setOrderRef(`AG2-${Math.floor(1000 + Math.random() * 9000)}`);
    setStep('done');
    setCart([]);
  };

  const chosenPay = PAYMENT_OPTIONS.find((p) => p.id === paymentId) || PAYMENT_OPTIONS[0];

  return (
    <div className="bg-[#FFFFFF] pb-24 md:pb-20">
      <div className="mx-auto max-w-[980px] px-4 sm:px-6 pt-6 sm:pt-10">
        {selectedProduct ? (
          <div className="space-y-8">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#DCE5DD]">
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#092817] hover:text-[#165335] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'en' ? 'Back to shop' : 'Retour au catalogue'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('cart');
                  setCartOpen(true);
                }}
                className="min-h-[38px] px-4 rounded-md bg-[#092817] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Panier ({totalItems})</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-6 bg-[#F2F6F3] border border-[#DCE5DD]">
                <SmartImage
                  src={selectedProduct.image}
                  alt={lang === 'en' ? selectedProduct.nameEn : selectedProduct.nameFr}
                  containerClassName="aspect-[4/3] w-full"
                />
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div>
                  <p className="v2-mono text-xs text-[#55665C]">
                    {selectedProduct.category} · {selectedProduct.brand} · Réf. {selectedProduct.sku}
                  </p>
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-[#092817] mt-2 leading-tight">
                    {lang === 'en' ? selectedProduct.nameEn : selectedProduct.nameFr}
                  </h1>
                  <p className="v2-mono text-2xl sm:text-3xl font-bold text-[#165335] mt-3">
                    {format(selectedProduct.priceEur, selectedProduct.priceFcfa)}
                  </p>
                </div>

                <p className="text-sm sm:text-base text-[#37473E] leading-relaxed">
                  {lang === 'en' ? selectedProduct.longDescEn : selectedProduct.longDescFr}
                </p>

                {(selectedProduct.options || []).map((group) => (
                  <div key={group.id}>
                    <p className="v2-mono text-[11px] uppercase text-[#55665C] mb-2">
                      {lang === 'en' ? group.labelEn : group.labelFr}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {group.choices.map((ch) => {
                        const active = variantMap[group.id] === ch.value;
                        return (
                          <button
                            key={ch.value}
                            type="button"
                            onClick={() => setVariantMap((prev) => ({ ...prev, [group.id]: ch.value }))}
                            className={`min-h-[38px] px-4 rounded-md border text-xs font-semibold cursor-pointer ${
                              active
                                ? 'bg-[#092817] border-[#092817] text-white'
                                : 'bg-white border-[#DCE5DD] text-[#092817]'
                            }`}
                          >
                            {lang === 'en' ? ch.labelEn : ch.labelFr}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <div className="inline-flex items-center border border-[#DCE5DD] bg-white rounded-md">
                    <button
                      type="button"
                      onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                      className="h-11 w-10 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="v2-mono w-8 text-center text-sm font-bold">{detailQty}</span>
                    <button
                      type="button"
                      onClick={() => setDetailQty((q) => Math.min(selectedProduct.stock, q + 1))}
                      className="h-11 w-10 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const summary = (selectedProduct.options || [])
                        .map((g) => variantMap[g.id])
                        .filter(Boolean)
                        .join(' · ');
                      addToCart(selectedProduct.id, detailQty, summary || undefined);
                    }}
                    className="flex-1 min-h-[44px] px-6 rounded-md bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Ajouter au panier · {format(selectedProduct.priceEur * detailQty, selectedProduct.priceFcfa * detailQty)}
                  </button>
                </div>

                {/* Caractéristiques hairline */}
                <dl className="divide-y divide-[#DCE5DD] border-t border-b border-[#DCE5DD] pt-1">
                  {selectedProduct.specs.map((s) => (
                    <div key={s.labelFr} className="py-2.5 flex justify-between gap-4 text-xs">
                      <dt className="text-[#55665C]">{lang === 'en' ? s.labelEn : s.labelFr}</dt>
                      <dd className="font-semibold text-[#092817] text-right">
                        {lang === 'en' ? s.valueEn : s.valueFr}
                      </dd>
                    </div>
                  ))}
                </dl>

                <p className="text-xs v2-mono text-[#55665C]">
                  Paiements : CinetPay · Wave · Orange Money · MTN MoMo · M-Pesa · Paystack · Stripe · PayPal (aperçu boutique).
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            <section className="pb-6 border-b border-[#092817] flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="v2-mono text-xs uppercase tracking-wider text-[#165335] font-semibold">
                  {lang === 'en' ? 'Equipment & Essentials' : 'Sélection d’atelier'}
                </p>
                <h1 className="text-3xl sm:text-5xl font-extrabold text-[#092817] mt-1">
                  {lang === 'en' ? 'Shop' : 'La boutique'}
                </h1>
                <p className="text-xs text-[#55665C] v2-mono mt-2">
                  Code AFRIC10 (-10 %) · CinetPay, Wave, Orange Money, MTN MoMo, M-Pesa, Paystack, Stripe, PayPal
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="inline-flex border border-[#DCE5DD] bg-white rounded-md overflow-hidden">
                  {(['fcfa', 'eur'] as const).map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => setCurrency(cur)}
                      className={`min-h-[38px] px-3 text-xs font-bold v2-mono uppercase cursor-pointer ${
                        currency === cur ? 'bg-[#092817] text-white' : 'text-[#092817]'
                      }`}
                    >
                      {cur}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStep('cart');
                    setCartOpen(true);
                  }}
                  className="min-h-[38px] px-4 rounded-md bg-[#B33F0B] hover:bg-[#923107] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Panier ({totalItems})</span>
                </button>
              </div>
            </section>

            {/* Filtres */}
            <section className="py-5 border-b border-[#DCE5DD] flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-8">
              <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
                {SHOP_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`py-1.5 text-sm whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
                      category === c
                        ? 'border-[#165335] text-[#092817] font-bold'
                        : 'border-transparent text-[#37473E] hover:text-[#092817]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="h-3.5 w-3.5 text-[#55665C] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Rechercher..."
                    className="min-h-[36px] w-44 pl-8 pr-3 bg-white border border-[#DCE5DD] rounded-md text-xs"
                  />
                </div>
                <select value={brand} onChange={(e) => setBrand(e.target.value)} className="min-h-[36px] px-2.5 bg-white border border-[#DCE5DD] rounded-md text-xs font-semibold cursor-pointer">
                  <option value="Toutes">Toutes marques</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'featured' | 'priceAsc' | 'priceDesc')} className="min-h-[36px] px-2.5 bg-white border border-[#DCE5DD] rounded-md text-xs font-semibold cursor-pointer">
                  <option value="featured">Sélection</option>
                  <option value="priceAsc">Prix croissant</option>
                  <option value="priceDesc">Prix décroissant</option>
                </select>
              </div>
            </section>

            {/* Grille produits */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filtered.map((p) => (
                <article key={p.id} className="group flex flex-col">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(p.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bg-[#F2F6F3] border border-[#DCE5DD] overflow-hidden cursor-pointer"
                  >
                    <SmartImage
                      src={p.image}
                      alt={lang === 'en' ? p.nameEn : p.nameFr}
                      containerClassName="aspect-[4/3] w-full"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>
                  <p className="text-xs text-[#55665C] mt-2.5">{p.category} · {p.brand}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(p.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-left mt-0.5 cursor-pointer"
                  >
                    <h2 className="text-base font-bold text-[#092817] group-hover:text-[#165335] leading-snug">
                      {lang === 'en' ? p.nameEn : p.nameFr}
                    </h2>
                  </button>
                  <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                    <span className="v2-mono text-sm font-bold text-[#092817]">
                      {format(p.priceEur, p.priceFcfa)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(p.id, 1)}
                      className="min-h-[34px] px-3 rounded-md bg-[#B33F0B] hover:bg-[#923107] text-white text-xs font-semibold cursor-pointer"
                    >
                      Ajouter
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Tiroir Panier */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="w-full sm:max-w-md sm:h-full max-h-[92vh] overflow-y-auto bg-[#FFFFFF] border-l border-[#092817] p-6 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#DCE5DD]">
              <h2 className="text-xl font-extrabold text-[#092817]">
                {step === 'cart' ? `Panier (${totalItems})` : step === 'pay' ? 'Paiement & Livraison' : 'Pré-commande validée'}
              </h2>
              <button type="button" onClick={() => setCartOpen(false)} className="p-2 cursor-pointer" aria-label="Fermer">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {step === 'done' ? (
              <div className="mt-6 space-y-4">
                <div className="p-4 bg-[#E5EFE8] border border-[#165335] text-sm space-y-1">
                  <p className="font-bold text-[#092817] flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-[#165335]" aria-hidden="true" />
                    Référence {orderRef} · {chosenPay.name}
                  </p>
                  <p className="text-xs text-[#37473E]">
                    Aperçu interactif de la boutique : aucun paiement réel n’a été débité.
                  </p>
                </div>
                <button type="button" onClick={() => setCartOpen(false)} className="w-full min-h-[42px] bg-[#092817] text-white rounded-md text-sm font-semibold cursor-pointer">
                  Continuer
                </button>
              </div>
            ) : step === 'cart' ? (
              <div className="mt-4 flex-1 flex flex-col">
                {cartDetails.length === 0 ? (
                  <p className="py-12 text-center text-sm text-[#37473E]">Votre panier est vide.</p>
                ) : (
                  <>
                    <div className="space-y-3 flex-1">
                      {cartDetails.map(({ product, qty, variant }) => (
                        <div key={getCartKey(product.id, variant)} className="bg-white border border-[#DCE5DD] p-3 flex items-center gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-[#092817] truncate">{lang === 'en' ? product.nameEn : product.nameFr}</p>
                            {variant && <p className="text-[11px] text-[#55665C] truncate">{variant}</p>}
                            <p className="v2-mono text-xs text-[#165335] font-semibold mt-0.5">{format(product.priceEur * qty, product.priceFcfa * qty)}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => updateQty(product.id, -1, variant)} className="h-7 w-7 border border-[#DCE5DD] rounded text-xs cursor-pointer">−</button>
                            <span className="v2-mono w-5 text-center text-xs font-bold">{qty}</span>
                            <button type="button" onClick={() => updateQty(product.id, 1, variant)} className="h-7 w-7 border border-[#DCE5DD] rounded text-xs cursor-pointer">+</button>
                            <button type="button" onClick={() => updateQty(product.id, -qty, variant)} className="p-1.5 text-[#55665C] hover:text-[#092817] cursor-pointer" aria-label="Retirer">
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="pt-4 border-t border-[#DCE5DD] space-y-3">
                      <div className="flex gap-2">
                        <input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="Code AFRIC10" className="flex-1 min-h-[38px] px-3 bg-white border border-[#DCE5DD] rounded-md text-xs uppercase font-semibold" />
                        <button type="button" onClick={() => promo.trim().toUpperCase() === 'AFRIC10' && setPromoOk(true)} className="px-4 bg-[#092817] text-white rounded-md text-xs font-semibold cursor-pointer">OK</button>
                      </div>
                      <div className="flex justify-between text-sm font-bold v2-mono">
                        <span>Total</span>
                        <span>{format(totalEur, totalFcfa)}</span>
                      </div>
                      <button type="button" onClick={() => setStep('pay')} className="w-full min-h-[44px] bg-[#B33F0B] hover:bg-[#923107] text-white rounded-md text-sm font-semibold cursor-pointer">
                        Choisir mon paiement
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <form onSubmit={confirmOrder} className="mt-4 space-y-4">
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {(['club', 'city', 'diaspora'] as const).map((d) => (
                    <button key={d} type="button" onClick={() => setDelivery(d)} className={`p-2 border rounded-md cursor-pointer font-semibold ${delivery === d ? 'border-[#092817] bg-white' : 'border-[#DCE5DD] text-[#37473E]'}`}>
                      {d === 'club' ? 'Club (0)' : d === 'city' ? 'Ville' : 'Diaspora'}
                    </button>
                  ))}
                </div>
                <div className="space-y-1.5 max-h-52 overflow-y-auto">
                  {PAYMENT_OPTIONS.map((p) => (
                    <button key={p.id} type="button" onClick={() => setPaymentId(p.id)} className={`w-full p-2.5 border rounded-md text-left text-xs cursor-pointer ${paymentId === p.id ? 'border-[#165335] bg-[#E5EFE8]' : 'border-[#DCE5DD] bg-white'}`}>
                      <span className="font-bold text-[#092817]">{p.name}</span>
                      <span className="text-[#55665C]"> · {lang === 'en' ? p.regionEn : p.regionFr}</span>
                    </button>
                  ))}
                </div>
                <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Prénom et nom*" className="w-full min-h-[40px] px-3 bg-white border border-[#DCE5DD] rounded-md text-sm" />
                <input required value={contact} onChange={(e) => setContact(e.target.value)} placeholder="WhatsApp ou e-mail*" className="w-full min-h-[40px] px-3 bg-white border border-[#DCE5DD] rounded-md text-sm" />
                <div className="flex justify-between text-sm font-bold v2-mono pt-2 border-t border-[#DCE5DD]">
                  <span>Total</span>
                  <span>{format(totalEur, totalFcfa)}</span>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setStep('cart')} className="px-4 min-h-[44px] border border-[#DCE5DD] bg-white rounded-md text-xs font-semibold cursor-pointer">Retour</button>
                  <button type="submit" className="flex-1 min-h-[44px] bg-[#B33F0B] hover:bg-[#923107] text-white rounded-md text-xs font-semibold cursor-pointer">Valider (aperçu)</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
