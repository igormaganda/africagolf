import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Check,
  CreditCard,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  PAYMENT_OPTIONS,
  SHOP_CATEGORIES,
  SHOP_PRODUCTS,
  ShopCategory,
  ShopProduct,
} from '../../data/shopData';
import { ProductDetailView } from './ProductDetailView';
import { SmartImage } from '../ui/SmartImage';
import { useLanguage } from '../../i18n';

interface CartItem {
  productId: string;
  qty: number;
  variant?: string;
}

const STORAGE_CART_KEY = 'africgolf_cart_v1';

const getCartKey = (productId: string, variant?: string) => `${productId}::${variant || ''}`;

export function GolfShopView() {
  const { lang } = useLanguage();
  const [currency, setCurrency] = useState<'fcfa' | 'eur'>('fcfa');
  const [category, setCategory] = useState<'Tous' | ShopCategory>('Tous');
  const [brandFilter, setBrandFilter] = useState<string>('Toutes');
  const [maxPrice, setMaxPrice] = useState<'all' | '40' | '100'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'priceAsc' | 'priceDesc' | 'stock'>('featured');
  const [query, setQuery] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'pay' | 'done'>('cart');
  const [selectedPayment, setSelectedPayment] = useState<string>('cinetpay');
  const [deliveryMode, setDeliveryMode] = useState<'club' | 'city' | 'diaspora'>('club');
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  const formatPrice = (eur: number, fcfa: number) =>
    currency === 'fcfa'
      ? `${fcfa.toLocaleString('fr-FR')} FCFA`
      : `${eur.toLocaleString('fr-FR')} €`;

  const brands = useMemo(
    () => Array.from(new Set(SHOP_PRODUCTS.map((p) => p.brand))).sort((a, b) => a.localeCompare(b)),
    []
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SHOP_PRODUCTS.filter((p) => {
      if (category !== 'Tous' && p.category !== category) return false;
      if (brandFilter !== 'Toutes' && p.brand !== brandFilter) return false;
      if (maxPrice !== 'all' && p.priceEur > Number(maxPrice)) return false;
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
      if (sortBy === 'stock') return b.stock - a.stock;
      return Number(Boolean(b.badgeFr)) - Number(Boolean(a.badgeFr));
    });
  }, [category, brandFilter, maxPrice, sortBy, query]);

  const hasActiveShopFilters =
    category !== 'Tous' || brandFilter !== 'Toutes' || maxPrice !== 'all' || query.trim() !== '';

  const resetShopFilters = () => {
    setCategory('Tous');
    setBrandFilter('Toutes');
    setMaxPrice('all');
    setSortBy('featured');
    setQuery('');
  };

  const cartDetails = useMemo(
    () =>
      cart
        .map((item) => {
          const product = SHOP_PRODUCTS.find((p) => p.id === item.productId);
          return product ? { ...item, product } : null;
        })
        .filter(Boolean) as { productId: string; qty: number; variant?: string; product: ShopProduct }[],
    [cart]
  );

  const selectedProduct = useMemo(
    () => SHOP_PRODUCTS.find((p) => p.id === selectedProductId) || null,
    [selectedProductId]
  );

  const totalItems = cart.reduce((acc, i) => acc + i.qty, 0);
  const subtotalEur = cartDetails.reduce((acc, i) => acc + i.product.priceEur * i.qty, 0);
  const subtotalFcfa = cartDetails.reduce((acc, i) => acc + i.product.priceFcfa * i.qty, 0);
  const discountFactor = promoApplied ? 0.9 : 1;
  const shippingEur = totalItems === 0 ? 0 : deliveryMode === 'club' ? 0 : deliveryMode === 'city' ? 6 : 18;
  const shippingFcfa = totalItems === 0 ? 0 : deliveryMode === 'club' ? 0 : deliveryMode === 'city' ? 4000 : 12000;
  const totalEur = Math.round(subtotalEur * discountFactor) + shippingEur;
  const totalFcfa = Math.round(subtotalFcfa * discountFactor) + shippingFcfa;

  const openProduct = (productId: string) => {
    setSelectedProductId(productId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeProduct = () => {
    setSelectedProductId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToCart = (productId: string, qtyToAdd = 1, variant?: string) => {
    const key = getCartKey(productId, variant);
    setCart((prev) => {
      const existing = prev.find((i) => getCartKey(i.productId, i.variant) === key);
      if (existing) {
        return prev.map((i) =>
          getCartKey(i.productId, i.variant) === key ? { ...i, qty: i.qty + qtyToAdd } : i
        );
      }
      return [...prev, { productId, qty: qtyToAdd, variant }];
    });
    setCheckoutStep('cart');
    setCartOpen(true);
  };

  const updateQty = (productId: string, delta: number, variant?: string) => {
    const key = getCartKey(productId, variant);
    setCart((prev) =>
      prev
        .map((i) =>
          getCartKey(i.productId, i.variant) === key ? { ...i, qty: i.qty + delta } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'AFRIC10') {
      setPromoApplied(true);
    }
  };

  const handleConfirmOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerContact.trim()) {
      setErrorMsg(
        lang === 'en'
          ? 'Please enter your name and phone or email.'
          : 'Veuillez renseigner votre nom et votre téléphone ou e-mail.'
      );
      return;
    }
    setErrorMsg('');
    setOrderRef(`AG-SHOP-${Math.floor(1000 + Math.random() * 9000)}`);
    setCheckoutStep('done');
    setCart([]);
  };

  const chosenPay = PAYMENT_OPTIONS.find((p) => p.id === selectedPayment) || PAYMENT_OPTIONS[0];

  return (
    <>
      {selectedProduct ? (
        <ProductDetailView
          product={selectedProduct}
          currency={currency}
          onChangeCurrency={setCurrency}
          totalCartItems={totalItems}
          onBack={closeProduct}
          onOpenCart={() => {
            setCheckoutStep('cart');
            setCartOpen(true);
          }}
          onSelectProduct={openProduct}
          onAddToCart={addToCart}
        />
      ) : (
      <div className="bg-[#E7EEE6] pb-24 md:pb-20">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {/* Hero GolfShop */}
        <section className="rounded-[28px] bg-gradient-to-br from-[#092817] via-[#12472C] to-[#165335] text-white p-6 sm:p-9 mb-6 shadow-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold text-[#F5C5A3] uppercase tracking-wider mb-2">
                {lang === 'en' ? 'AfricaGolf Store' : 'Boutique officielle AfricaGolf'}
              </p>
              <h1 className="text-3xl sm:text-[42px] font-extrabold leading-[1.08]">
                GolfShop — {lang === 'en' ? 'Curated gear for African play' : 'L’équipement pensé pour vos parcours'}
              </h1>
              <p className="text-sm sm:text-base text-[#E7F1EA] leading-relaxed mt-3">
                {lang === 'en'
                  ? 'Balls, breathable tropical gloves, travel bags and gift kits. Pay via CinetPay, Wave, Orange Money, MTN MoMo, M-Pesa, Paystack, Stripe or PayPal.'
                  : 'Balles, gants respirants pour climat chaud, sacs de voyage et coffrets. Paiements adaptés : CinetPay, Wave, Orange Money, MTN MoMo, M-Pesa, Paystack, Stripe et PayPal.'}
              </p>
              <p className="text-xs font-semibold text-[#DCEBE1] mt-3">
                {lang === 'en'
                  ? 'Promo code AFRIC10 (-10%) · Demo storefront (no real charge processed).'
                  : 'Code promo AFRIC10 (-10 %) · Aperçu boutique (aucun paiement réel débité).'}
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-3 shrink-0">
              <div className="flex items-center rounded-full bg-white/15 border border-white/25 p-1">
                {(['fcfa', 'eur'] as const).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`min-h-[36px] px-4 rounded-full text-xs font-extrabold uppercase cursor-pointer transition-colors ${
                      currency === cur ? 'bg-white text-[#092817]' : 'text-white hover:bg-white/10'
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setCheckoutStep('cart');
                  setCartOpen(true);
                }}
                className="min-h-[46px] px-5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>
                  {lang === 'en' ? 'Cart' : 'Panier'} ({totalItems})
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Bandeau moyens de paiement Afrique & International */}
        <section className="bento-card rounded-3xl p-4 sm:p-5 mb-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-xs font-extrabold text-[#092817] uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#165335]" aria-hidden="true" />
              <span>
                {lang === 'en'
                  ? 'Supported African & international payment methods'
                  : 'Moyens de paiement acceptés (Afrique & diaspora)'}
              </span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {PAYMENT_OPTIONS.map((p) => (
              <span
                key={p.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-xs font-bold text-[#092817]"
              >
                {p.kind === 'card' ? (
                  <CreditCard className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                ) : (
                  <Smartphone className="h-3.5 w-3.5 text-[#B33F0B]" aria-hidden="true" />
                )}
                <span>{p.name}</span>
              </span>
            ))}
          </div>
        </section>

        {/* Filtres & recherche */}
        <section className="bento-card rounded-3xl p-4 sm:p-5 mb-6 space-y-3.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="-mx-2 px-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {SHOP_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`min-h-[38px] px-4 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#092817] text-white'
                        : 'bg-[#F4F7F3] border border-[#B8C7BC] text-[#092817] hover:bg-[#DCEBE1]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative lg:w-72 shrink-0">
              <Search
                className="h-4 w-4 text-[#37473E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'en' ? 'Search gear...' : 'Rechercher un produit...'}
                className="w-full min-h-[42px] pl-10 pr-4 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] text-sm font-medium text-[#0F1F16] placeholder:text-[#4B5B51]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
                aria-label={lang === 'en' ? 'Filter by brand' : 'Filtrer par marque'}
                className="min-h-[36px] px-3.5 rounded-full bg-white border border-[#B8C7BC] text-xs font-bold text-[#092817] cursor-pointer"
              >
                <option value="Toutes">{lang === 'en' ? 'All brands' : 'Toutes marques'}</option>
                {brands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value as 'all' | '40' | '100')}
                aria-label={lang === 'en' ? 'Max budget' : 'Budget maximum'}
                className="min-h-[36px] px-3.5 rounded-full bg-white border border-[#B8C7BC] text-xs font-bold text-[#092817] cursor-pointer"
              >
                <option value="all">{lang === 'en' ? 'All prices' : 'Tous prix'}</option>
                <option value="40">
                  {currency === 'fcfa' ? '≤ 26 000 FCFA' : '≤ 40 €'}
                </option>
                <option value="100">
                  {currency === 'fcfa' ? '≤ 65 000 FCFA' : '≤ 100 €'}
                </option>
              </select>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'featured' | 'priceAsc' | 'priceDesc' | 'stock')
                }
                aria-label={lang === 'en' ? 'Sort products' : 'Trier les articles'}
                className="min-h-[36px] px-3.5 rounded-full bg-white border border-[#B8C7BC] text-xs font-bold text-[#092817] cursor-pointer"
              >
                <option value="featured">{lang === 'en' ? 'Featured' : 'Sélection'}</option>
                <option value="priceAsc">{lang === 'en' ? 'Price: Low to High' : 'Prix croissant'}</option>
                <option value="priceDesc">{lang === 'en' ? 'Price: High to Low' : 'Prix décroissant'}</option>
                <option value="stock">{lang === 'en' ? 'Most in stock' : 'Disponibilité'}</option>
              </select>

              {hasActiveShopFilters && (
                <button
                  type="button"
                  onClick={resetShopFilters}
                  className="min-h-[36px] px-3 rounded-full text-xs font-bold text-[#923107] hover:bg-[#F9E3DE] cursor-pointer"
                >
                  {lang === 'en' ? 'Reset' : 'Réinitialiser'}
                </button>
              )}
            </div>

            <p className="text-xs font-bold text-[#37473E] tabular-nums">
              {filteredProducts.length}{' '}
              {lang === 'en'
                ? filteredProducts.length > 1
                  ? 'items'
                  : 'item'
                : filteredProducts.length > 1
                ? 'articles'
                : 'article'}
            </p>
          </div>
        </section>

        {/* Grille produits */}
        {filteredProducts.length === 0 ? (
          <div className="bento-card rounded-3xl p-12 text-center">
            <p className="text-base font-extrabold text-[#092817]">
              {lang === 'en'
                ? 'No products match your filters.'
                : 'Aucun article ne correspond à vos filtres.'}
            </p>
            <button
              type="button"
              onClick={resetShopFilters}
              className="mt-4 min-h-[42px] px-5 rounded-full bg-[#092817] text-white text-sm font-bold cursor-pointer"
            >
              {lang === 'en' ? 'Reset filters' : 'Réinitialiser'}
            </button>
          </div>
        ) : null}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="bento-card rounded-3xl overflow-hidden flex flex-col hover:border-[#165335] transition-colors"
            >
              <button
                type="button"
                onClick={() => openProduct(product.id)}
                className="relative block w-full text-left cursor-pointer bg-[#EBF0EA] overflow-hidden group"
              >
                <SmartImage
                  src={product.image}
                  alt={lang === 'en' ? product.nameEn : product.nameFr}
                  containerClassName="aspect-[4/3] w-full"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackTitle={product.brand}
                />
                {(product.badgeFr || product.badgeEn) && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#092817] text-white text-[11px] font-bold">
                    {lang === 'en' ? product.badgeEn : product.badgeFr}
                  </span>
                )}
              </button>

              <div className="p-4 sm:p-5 flex-1 flex flex-col">
                <p className="text-[11px] font-extrabold text-[#165335] uppercase tracking-wider">
                  {product.category}
                </p>
                <button
                  type="button"
                  onClick={() => openProduct(product.id)}
                  className="text-left mt-1 cursor-pointer"
                >
                  <h3 className="text-base font-extrabold text-[#092817] hover:text-[#165335] leading-snug transition-colors">
                    {lang === 'en' ? product.nameEn : product.nameFr}
                  </h3>
                </button>
                <p className="text-xs text-[#37473E] leading-relaxed mt-1.5">
                  {lang === 'en' ? product.descEn : product.descFr}
                </p>

                <div className="mt-auto pt-4 space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-lg font-extrabold text-[#092817] tabular-nums leading-none">
                      {formatPrice(product.priceEur, product.priceFcfa)}
                    </p>
                    <p className="text-[11px] font-semibold text-[#37473E] tabular-nums">
                      {product.stock} {lang === 'en' ? 'in stock' : 'en stock'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openProduct(product.id)}
                      className="min-h-[40px] px-3 rounded-full bg-[#F4F7F3] border border-[#B8C7BC] hover:bg-[#DCEBE1] text-[#092817] text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                    >
                      {lang === 'en' ? 'Details' : 'Voir le détail'}
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(product.id, 1)}
                      className="flex-1 min-h-[40px] px-3.5 rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                    >
                      {lang === 'en' ? 'Add' : 'Ajouter'}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      </div>
      )}

      {/* Tiroir Panier & Paiement Afrique/International */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#092817]/65 backdrop-blur-[2px] flex items-end sm:items-center justify-end"
          role="dialog"
          aria-modal="true"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg sm:h-full max-h-[92vh] overflow-y-auto bg-white p-5 sm:p-7 shadow-2xl rounded-t-3xl sm:rounded-none flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#BCCAC0]">
              <h2 className="text-xl font-extrabold text-[#092817]">
                {checkoutStep === 'cart'
                  ? lang === 'en'
                    ? `Your Cart (${totalItems})`
                    : `Votre panier (${totalItems})`
                  : checkoutStep === 'pay'
                  ? lang === 'en'
                    ? 'Payment & Delivery'
                    : 'Paiement & livraison'
                  : lang === 'en'
                  ? 'Order confirmed'
                  : 'Commande enregistrée'}
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Fermer"
                className="min-h-[40px] min-w-[40px] rounded-full hover:bg-[#E7EEE6] flex items-center justify-center text-[#092817] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {checkoutStep === 'done' ? (
              <div className="mt-8 space-y-5">
                <div className="p-5 rounded-2xl bg-[#DCEBE1] border border-[#165335] flex items-start gap-3">
                  <Check className="h-6 w-6 text-[#165335] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-base font-extrabold text-[#092817]">
                      {lang === 'en' ? 'Order preview confirmed!' : 'Pré-commande validée !'}
                    </p>
                    <p className="text-xs font-bold text-[#165335] mt-1 tabular-nums">
                      Réf. {orderRef} · {chosenPay.name}
                    </p>
                    <p className="text-xs text-[#2F3E35] mt-2 leading-relaxed">
                      {lang === 'en'
                        ? 'This is an interactive storefront preview. No real payment has been debited from your account.'
                        : 'Ceci est un aperçu interactif du GolfShop. Aucune somme réelle n’a été débitée sur votre moyen de paiement.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="w-full min-h-[46px] rounded-full bg-[#092817] text-white text-sm font-bold cursor-pointer"
                >
                  {lang === 'en' ? 'Continue browsing' : 'Continuer mes achats'}
                </button>
              </div>
            ) : checkoutStep === 'cart' ? (
              <div className="mt-4 flex-1 flex flex-col">
                {cartDetails.length === 0 ? (
                  <p className="text-sm text-[#37473E] py-12 text-center">
                    {lang === 'en' ? 'Your cart is empty.' : 'Votre panier est vide.'}
                  </p>
                ) : (
                  <>
                    <div className="space-y-3 flex-1">
                      {cartDetails.map(({ product, qty, variant }) => (
                        <div
                          key={getCartKey(product.id, variant)}
                          className="rounded-2xl bg-[#F4F7F3] border border-[#B8C7BC] p-3 flex items-center gap-3"
                        >
                          <div className="w-16 h-14 rounded-xl overflow-hidden shrink-0 bg-[#EBF0EA]">
                            <SmartImage
                              src={product.image}
                              alt={product.nameFr}
                              containerClassName="w-full h-full"
                              fallbackTitle={product.brand}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-extrabold text-[#092817] leading-snug truncate">
                              {lang === 'en' ? product.nameEn : product.nameFr}
                            </p>
                            {variant && (
                              <p className="text-[11px] font-semibold text-[#37473E] truncate">
                                {variant}
                              </p>
                            )}
                            <p className="text-xs font-bold text-[#165335] tabular-nums mt-0.5">
                              {formatPrice(product.priceEur * qty, product.priceFcfa * qty)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, -1, variant)}
                              aria-label="Retirer"
                              className="h-8 w-8 rounded-lg bg-white border border-[#B8C7BC] flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-6 text-center text-xs font-extrabold tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, 1, variant)}
                              aria-label="Ajouter"
                              className="h-8 w-8 rounded-lg bg-white border border-[#B8C7BC] flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => updateQty(product.id, -qty, variant)}
                              aria-label="Supprimer"
                              className="h-8 w-8 rounded-lg hover:bg-[#F9E3DE] text-[#992D1E] flex items-center justify-center cursor-pointer ml-1"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Promo + Récap */}
                    <div className="mt-5 pt-4 border-t border-[#BCCAC0] space-y-3">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                          placeholder={lang === 'en' ? 'Promo code (AFRIC10)' : 'Code promo (AFRIC10)'}
                          className="flex-1 min-h-[40px] px-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-xs font-bold uppercase text-[#092817]"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          className="min-h-[40px] px-4 rounded-xl bg-[#092817] text-white text-xs font-bold cursor-pointer"
                        >
                          OK
                        </button>
                      </div>
                      {promoApplied && (
                        <p className="text-xs font-bold text-[#165335]">
                          {lang === 'en' ? 'AFRIC10 applied (-10%)' : 'Code AFRIC10 appliqué (-10 %)'}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-base font-extrabold text-[#092817] tabular-nums">
                        <span>{lang === 'en' ? 'Total' : 'Total estimé'}</span>
                        <span>{formatPrice(totalEur, totalFcfa)}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setCheckoutStep('pay')}
                        className="w-full min-h-[46px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold cursor-pointer"
                      >
                        {lang === 'en' ? 'Choose payment method' : 'Choisir mon moyen de paiement'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <form onSubmit={handleConfirmOrder} className="mt-4 space-y-5" noValidate>
                {/* Mode de livraison */}
                <div>
                  <p className="text-xs font-extrabold text-[#092817] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-[#165335]" aria-hidden="true" />
                    <span>{lang === 'en' ? 'Delivery' : 'Livraison'}</span>
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { id: 'club' as const, label: lang === 'en' ? 'Club pickup' : 'Retrait club', sub: lang === 'en' ? 'Free' : 'Gratuit' },
                      { id: 'city' as const, label: lang === 'en' ? 'City courier' : 'Livraison ville', sub: currency === 'fcfa' ? '4 000 F' : '6 €' },
                      { id: 'diaspora' as const, label: 'Diaspora', sub: currency === 'fcfa' ? '12 000 F' : '18 €' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDeliveryMode(opt.id)}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer ${
                          deliveryMode === opt.id
                            ? 'bg-[#DCEBE1] border-[#092817] font-extrabold text-[#092817]'
                            : 'bg-[#F4F7F3] border-[#B8C7BC] font-semibold text-[#37473E]'
                        }`}
                      >
                        <span className="block">{opt.label}</span>
                        <span className="block text-[11px] text-[#165335] tabular-nums">{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Moyens de paiement Afrique & International */}
                <div>
                  <p className="text-xs font-extrabold text-[#092817] uppercase tracking-wider mb-2">
                    {lang === 'en' ? 'Payment method' : 'Moyen de paiement'}
                  </p>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {PAYMENT_OPTIONS.map((opt) => {
                      const active = selectedPayment === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedPayment(opt.id)}
                          className={`w-full p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                            active
                              ? 'bg-[#DCEBE1] border-[#092817] ring-1 ring-[#092817]'
                              : 'bg-[#F4F7F3] border-[#B8C7BC] hover:bg-[#E7EEE6]'
                          }`}
                        >
                          <span
                            className={`h-8 px-2.5 rounded-lg text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${opt.accent}`}
                          >
                            {opt.name.split(' ')[0]}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-extrabold text-[#092817]">
                              {opt.name}{' '}
                              <span className="font-semibold text-[#165335]">
                                · {lang === 'en' ? opt.regionEn : opt.regionFr}
                              </span>
                            </p>
                            <p className="text-[11px] text-[#37473E] leading-snug mt-0.5">
                              {lang === 'en' ? opt.detailEn : opt.detailFr}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={lang === 'en' ? 'Full name *' : 'Prénom et nom *'}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm text-[#0F1F16] placeholder:text-[#4B5B51]"
                  />
                  <input
                    type="text"
                    value={customerContact}
                    onChange={(e) => setCustomerContact(e.target.value)}
                    placeholder={lang === 'en' ? 'WhatsApp or email *' : 'Mobile / WhatsApp ou e-mail *'}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#F4F7F3] border border-[#B8C7BC] text-sm text-[#0F1F16] placeholder:text-[#4B5B51]"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-bold text-[#992D1E]" role="alert">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-3 border-t border-[#BCCAC0] flex items-center justify-between text-base font-extrabold text-[#092817] tabular-nums">
                  <span>{lang === 'en' ? 'Total to pay' : 'Total à régler'}</span>
                  <span>{formatPrice(totalEur, totalFcfa)}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCheckoutStep('cart')}
                    className="min-h-[46px] px-4 rounded-full bg-[#E7EEE6] border border-[#B8C7BC] text-[#092817] text-xs font-bold cursor-pointer"
                  >
                    {lang === 'en' ? 'Back' : 'Retour'}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[46px] rounded-full bg-[#B33F0B] hover:bg-[#923107] text-white text-sm font-bold cursor-pointer"
                  >
                    {lang === 'en'
                      ? `Pay with ${chosenPay.name} (preview)`
                      : `Payer avec ${chosenPay.name} (aperçu)`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
