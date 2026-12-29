export type ShopCategory =
  | 'Balles'
  | 'Gants & Textiles'
  | 'Accessoires'
  | 'Sacs & Clubs'
  | 'Coffrets';

export interface ShopSpec {
  labelFr: string;
  labelEn: string;
  valueFr: string;
  valueEn: string;
}

export interface ShopOptionGroup {
  id: string;
  labelFr: string;
  labelEn: string;
  choices: {
    value: string;
    labelFr: string;
    labelEn: string;
  }[];
}

export interface ShopProduct {
  id: string;
  sku: string;
  nameFr: string;
  nameEn: string;
  category: ShopCategory;
  priceEur: number;
  priceFcfa: number;
  brand: string;
  stock: number;
  badgeFr?: string;
  badgeEn?: string;
  descFr: string;
  descEn: string;
  longDescFr: string;
  longDescEn: string;
  image: string;
  options?: ShopOptionGroup[];
  specs: ShopSpec[];
  inBoxFr: string[];
  inBoxEn: string[];
  careFr: string;
  careEn: string;
  relatedIds: string[];
}

export interface PaymentOption {
  id: string;
  name: string;
  regionFr: string;
  regionEn: string;
  detailFr: string;
  detailEn: string;
  kind: 'mobile' | 'aggregator' | 'card';
  accent: string;
}

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 'balls-pro-tour',
    sku: 'AG-BAL-012',
    nameFr: 'Boîte de 12 balles Tour Distance',
    nameEn: 'Tour Distance Golf Balls (12-pack)',
    category: 'Balles',
    priceEur: 34,
    priceFcfa: 22000,
    brand: 'Srixon / Sélection',
    stock: 28,
    badgeFr: 'Best-seller',
    badgeEn: 'Best seller',
    descFr: '3 pièces, vol stable dans le vent côtier et bon toucher autour du green.',
    descEn: '3-piece construction, wind-stable flight and soft greenside feel.',
    longDescFr:
      'Pensées pour les parcours africains exposés au vent atlantique ou aux brises de l’océan Indien, ces balles 3 pièces associent un noyau à forte compression progressive et une enveloppe uréthane résistante à l’abrasion des bunkers tropicaux. Elles offrent une trajectoire tendue au driver tout en conservant du mordant sur les approches levées.',
    longDescEn:
      'Selected for African layouts exposed to Atlantic gusts or Indian Ocean breezes, these 3-piece balls combine a progressive compression core with a durable cover that holds up in gritty coastal bunkers. Expect a piercing flight off the tee with reliable greenside spin.',
    image: '/src/assets/images/shop_golf_balls_1798466898389.jpg',
    options: [
      {
        id: 'color',
        labelFr: 'Coloris',
        labelEn: 'Color',
        choices: [
          { value: 'Blanc Tour', labelFr: 'Blanc Tour', labelEn: 'Tour White' },
          { value: 'Jaune Visibilité', labelFr: 'Jaune Visibilité', labelEn: 'High-Vis Yellow' },
        ],
      },
    ],
    specs: [
      { labelFr: 'Construction', labelEn: 'Construction', valueFr: '3 pièces · enveloppe douce', valueEn: '3-piece · soft cover' },
      { labelFr: 'Compression', labelEn: 'Compression', valueFr: '82 (vitesse modérée à rapide)', valueEn: '82 (mid to fast swing)' },
      { labelFr: 'Alvéoles', labelEn: 'Dimples', valueFr: '338 alvéoles aérodynamiques', valueEn: '338 aerodynamic dimples' },
      { labelFr: 'Homologation', labelEn: 'Compliance', valueFr: 'Conforme R&A / USGA', valueEn: 'R&A / USGA conforming' },
    ],
    inBoxFr: [
      '1 boîte complète de 12 balles numérotées (1 à 4)',
      'Ligne d’alignement intégrée pour le putting',
    ],
    inBoxEn: [
      '1 full dozen box numbered 1 to 4',
      'Integrated putting alignment sidestamp',
    ],
    careFr: 'Rincer à l’eau claire après une sortie de bunker humide pour préserver la tenue de trajectoire et la propreté des alvéoles.',
    careEn: 'Rinse with fresh water after wet bunker shots to maintain dimple cleanliness and true flight.',
    relatedIds: ['wedge-sand-56', 'glove-allweather', 'kit-debutant-9'],
  },
  {
    id: 'glove-allweather',
    sku: 'AG-GLV-004',
    nameFr: 'Gant cuir respirant Tropical Fit',
    nameEn: 'Tropical Fit Breathable Leather Glove',
    category: 'Gants & Textiles',
    priceEur: 22,
    priceFcfa: 14500,
    brand: 'AfricaGolf Studio',
    stock: 19,
    badgeFr: 'Climat chaud',
    badgeEn: 'Hot weather',
    descFr: 'Paume en cuir cabretta fin et zones mesh anti-humidité adaptées à la chaleur.',
    descEn: 'Fine cabretta leather palm with anti-humidity mesh built for tropical rounds.',
    longDescFr:
      'Développé pour garder un grip franc dès 30 °C ou sous forte humidité côtière, le gant Tropical Fit associe une paume en cuir cabretta sélectionné à des inserts micro-perforés sur les phalanges et le dos de la main. La patte auto-agrippante reste souple et tient sans serrer le poignet.',
    longDescEn:
      'Engineered for a confident grip above 30 °C and in humid coastal air, the Tropical Fit glove pairs a supple cabretta leather palm with micro-perforated mesh panels along the knuckles and backhand for continuous airflow.',
    image: '/src/assets/images/shop_golf_glove_1798466899354.jpg',
    options: [
      {
        id: 'hand',
        labelFr: 'Main gantée',
        labelEn: 'Glove hand',
        choices: [
          { value: 'Gauche (Droitier)', labelFr: 'Main gauche (droitier)', labelEn: 'Left hand (RH golfer)' },
          { value: 'Droite (Gaucher)', labelFr: 'Main droite (gaucher)', labelEn: 'Right hand (LH golfer)' },
        ],
      },
      {
        id: 'size',
        labelFr: 'Taille',
        labelEn: 'Size',
        choices: [
          { value: 'S', labelFr: 'S', labelEn: 'S' },
          { value: 'M', labelFr: 'M', labelEn: 'M' },
          { value: 'ML', labelFr: 'ML', labelEn: 'ML' },
          { value: 'L', labelFr: 'L', labelEn: 'L' },
          { value: 'XL', labelFr: 'XL', labelEn: 'XL' },
        ],
      },
    ],
    specs: [
      { labelFr: 'Matière paume', labelEn: 'Palm material', valueFr: 'Cuir cabretta pleine fleur 0,5 mm', valueEn: '0.5 mm full-grain cabretta leather' },
      { labelFr: 'Dos de main', labelEn: 'Backhand', valueFr: 'Lycra & mesh ventilé anti-chaleur', valueEn: 'Breathable stretch mesh' },
      { labelFr: 'Fermeture', labelEn: 'Closure', valueFr: 'Velcro ergonomique incliné', valueEn: 'Angled ergonomic velcro tab' },
      { labelFr: 'Usage idéal', labelEn: 'Best for', valueFr: 'Climat tropical, été & savane', valueEn: 'Tropical, coastal & hot rounds' },
    ],
    inBoxFr: [
      '1 gant individuel sous pochette zippée anti-humidité',
      'Repère taille imprimé à l’intérieur du poignet',
    ],
    inBoxEn: [
      '1 glove in a resealable anti-humidity pouch',
      'Size guide printed inside cuff',
    ],
    careFr: 'Laisser sécher à plat à l’ombre après la partie, sans le ranger en boule dans la poche du sac. Ne pas laver en machine.',
    careEn: 'Air dry flat in the shade after play. Avoid stuffing wet inside the bag and never machine wash.',
    relatedIds: ['polo-edition-lagune', 'cap-sun-terracotta', 'balls-pro-tour'],
  },
  {
    id: 'polo-edition-lagune',
    sku: 'AG-TEX-018',
    nameFr: 'Polo AfricaGolf — Édition Lagune',
    nameEn: 'AfricaGolf Polo — Lagoon Edition',
    category: 'Gants & Textiles',
    priceEur: 49,
    priceFcfa: 32000,
    brand: 'AfricaGolf Studio',
    stock: 14,
    descFr: 'Tissu respirant UV50+, coupe souple pour un swing libre dès 7 h du matin.',
    descEn: 'Breathable UV50+ fabric tailored for an unrestricted swing.',
    longDescFr:
      'Un polo élégant pensé pour passer naturellement du tee n° 1 au déjeuner au club-house. Son piqué technique léger sèche en quelques minutes, bloque efficacement les UV (indice UV50+) et ne tire pas sur les épaules en haut du backswing.',
    longDescEn:
      'Designed to transition effortlessly from the first tee to clubhouse lunch. The lightweight technical piqué wicks moisture quickly, provides UV50+ sun protection, and stretches cleanly through shoulder turn.',
    image: '/src/assets/images/shop_golf_polo_1798466900138.jpg',
    options: [
      {
        id: 'size',
        labelFr: 'Taille',
        labelEn: 'Size',
        choices: [
          { value: 'S', labelFr: 'S', labelEn: 'S' },
          { value: 'M', labelFr: 'M', labelEn: 'M' },
          { value: 'L', labelFr: 'L', labelEn: 'L' },
          { value: 'XL', labelFr: 'XL', labelEn: 'XL' },
          { value: 'XXL', labelFr: 'XXL', labelEn: 'XXL' },
        ],
      },
      {
        id: 'color',
        labelFr: 'Teinte',
        labelEn: 'Colorway',
        choices: [
          { value: 'Vert Émeraude', labelFr: 'Vert Émeraude', labelEn: 'Deep Emerald' },
          { value: 'Sable Ivoire', labelFr: 'Sable Ivoire', labelEn: 'Ivory Sand' },
        ],
      },
    ],
    specs: [
      { labelFr: 'Composition', labelEn: 'Fabric', valueFr: '88 % polyester recyclé · 12 % élasthanne', valueEn: '88% recycled polyester · 12% elastane' },
      { labelFr: 'Protection solaire', labelEn: 'Sun rating', valueFr: 'Indice UV50+', valueEn: 'UPF 50+ rated' },
      { labelFr: 'Coupe', labelEn: 'Fit', valueFr: 'Droite souple (regular athletic)', valueEn: 'Relaxed athletic fit' },
      { labelFr: 'Finition', labelEn: 'Detail', valueFr: 'Col structuré 3 boutons anti-enroulement', valueEn: '3-button anti-curl structured collar' },
    ],
    inBoxFr: [
      '1 polo Édition Lagune sous housse kraft',
      'Bouton de rechange cousu sur l’étiquette interne',
    ],
    inBoxEn: [
      '1 Lagoon Edition polo in kraft sleeve',
      'Spare button sewn inside care tag',
    ],
    careFr: 'Lavage à 30 °C sur l’envers sans adoucissant. Séchage sur cintre à l’ombre recommandé, repassage inutile.',
    careEn: 'Machine wash cold inside out without fabric softener. Hang dry in shade; wrinkle-resistant.',
    relatedIds: ['cap-sun-terracotta', 'glove-allweather', 'bag-stand-light'],
  },
  {
    id: 'rangefinder-compact',
    sku: 'AG-ACC-007',
    nameFr: 'Télémètre laser compact 800 m',
    nameEn: 'Compact Laser Rangefinder (800 m)',
    category: 'Accessoires',
    priceEur: 129,
    priceFcfa: 84500,
    brand: 'OpticGreen',
    stock: 8,
    badgeFr: 'Mode pente off',
    badgeEn: 'Slope switch',
    descFr: 'Précision ±0,5 m, mode compétition désactivant la compensation de pente.',
    descEn: '±0.5 m accuracy with tournament-legal slope toggle switch.',
    longDescFr:
      'Léger et lisible en plein soleil, ce télémètre verrouille le drapeau en moins de 0,4 seconde avec une légère vibration de confirmation. Son sélecteur physique visible désactive la compensation de dénivelé pour rester parfaitement conforme en compétition officielle.',
    longDescEn:
      'Pocket-sized and crisp in bright African sunlight, this laser rangefinder locks onto the flagstick in under 0.4 seconds with haptic confirmation. An external toggle disables slope compensation for full tournament legality.',
    image: '/src/assets/images/shop_rangefinder_1798466900931.jpg',
    specs: [
      { labelFr: 'Portée utile', labelEn: 'Range', valueFr: '5 m à 800 m (drapeau jusqu’à 300 m)', valueEn: '5 m to 800 m (flag lock up to 300 m)' },
      { labelFr: 'Précision', labelEn: 'Accuracy', valueFr: '±0,5 m · grossissement 6×', valueEn: '±0.5 m · 6× magnification' },
      { labelFr: 'Mode tournoi', labelEn: 'Tournament mode', valueFr: 'Interrupteur pente mécanique visible', valueEn: 'External physical slope switch' },
      { labelFr: 'Autonomie & étanchéité', labelEn: 'Battery & rating', valueFr: 'USB-C rechargeable · IP54 pluie fine', valueEn: 'USB-C rechargeable · IP54 weather resistant' },
    ],
    inBoxFr: [
      '1 télémètre laser OpticGreen 800 m',
      'Étui rigide zippé avec mousqueton de sac',
      'Câble USB-C et chiffon microfibre optique',
    ],
    inBoxEn: [
      '1 OpticGreen 800 m laser rangefinder',
      'Hard zip case with bag carabiner',
      'USB-C cable and optical microfiber cloth',
    ],
    careFr: 'Nettoyer la lentille uniquement avec le chiffon fourni. Ranger dans l’étui rigide pour éviter sable fin et chocs.',
    careEn: 'Clean lenses only with the supplied microfiber cloth. Keep zipped inside the case away from bunker sand.',
    relatedIds: ['bag-stand-light', 'wedge-sand-56', 'balls-pro-tour'],
  },
  {
    id: 'bag-stand-light',
    sku: 'AG-SAC-002',
    nameFr: 'Sac trépied ultra-léger Voyage',
    nameEn: 'Ultra-Light Travel Stand Bag',
    category: 'Sacs & Clubs',
    priceEur: 159,
    priceFcfa: 104000,
    brand: 'Fairway Nomad',
    stock: 6,
    descFr: '1,9 kg, 5 compartiments et capuche pluie intégrée. Idéal cabine & avion.',
    descEn: '1.9 kg, 5-way divider and rain hood included. Easy air travel.',
    longDescFr:
      'Conçu pour les golfeurs nomades entre Abidjan, Casablanca, Dakar, Kigali et l’île Maurice, ce sac trépied pèse moins de 2 kg tout en logeant un jeu complet. Sa toile ripstop déperlante résiste à la poussière latéritique comme aux averses tropicales, et ses bretelles doubles équilibrent la charge sans fatigue.',
    longDescEn:
      'Built for traveling golfers hopping between courses, this stand bag weighs only 1.9 kg yet holds a full set comfortably. Water-repellent ripstop fabric shrugs off coastal spray and red dust, while ergonomic dual straps balance the load.',
    image: '/src/assets/images/shop_stand_bag_1798466901397.jpg',
    options: [
      {
        id: 'color',
        labelFr: 'Finition',
        labelEn: 'Finish',
        choices: [
          { value: 'Vert Forêt / Crème', labelFr: 'Vert Forêt / Crème', labelEn: 'Forest Green / Cream' },
          { value: 'Charbon / Terracotta', labelFr: 'Charbon / Terracotta', labelEn: 'Charcoal / Terracotta' },
        ],
      },
    ],
    specs: [
      { labelFr: 'Poids à vide', labelEn: 'Dry weight', valueFr: '1,9 kg', valueEn: '1.9 kg (4.2 lbs)' },
      { labelFr: 'Diviseurs', labelEn: 'Top dividers', valueFr: '5 compartiments velours pleine hauteur', valueEn: '5-way full-length soft dividers' },
      { labelFr: 'Rangements', labelEn: 'Pockets', valueFr: '6 poches dont 1 isotherme et 1 doublée objets précieux', valueEn: '6 pockets incl. insulated bottle & valuables' },
      { labelFr: 'Accessoires intégrés', labelEn: 'Included extras', valueFr: 'Capuche pluie + anneau serviette & porte-parapluie', valueEn: 'Rain hood, towel ring & umbrella holder' },
    ],
    inBoxFr: [
      '1 sac trépied Fairway Nomad Voyage',
      'Capuche pluie assortie à pressions rapides',
      'Harnais double bretelle rembourré',
    ],
    inBoxEn: [
      '1 Fairway Nomad Travel stand bag',
      'Matching snap-on rain hood',
      'Padded dual shoulder harness',
    ],
    careFr: 'Brosser à sec après un parcours poussiéreux et rincer légèrement la base des pieds rétractables si besoin.',
    careEn: 'Brush off dry dust after dusty rounds and wipe down stand legs with a damp cloth.',
    relatedIds: ['wedge-sand-56', 'rangefinder-compact', 'kit-debutant-9'],
  },
  {
    id: 'kit-debutant-9',
    sku: 'AG-COF-009',
    nameFr: 'Coffret Découverte — Tees, serviette & carnet',
    nameEn: 'Starter Gift Box — Tees, Towel & Logbook',
    category: 'Coffrets',
    priceEur: 39,
    priceFcfa: 25500,
    brand: 'AfricaGolf Studio',
    stock: 22,
    badgeFr: 'Idée cadeau',
    badgeEn: 'Gift pick',
    descFr: '50 tees bambou, serviette microfibre, relève-pitch métal et carnet de parcours.',
    descEn: '50 bamboo tees, microfiber towel, metal divot tool & yardage notebook.',
    longDescFr:
      'Le cadeau idéal pour accompagner une première carte verte, un tournoi d’entreprise ou un week-end entre amis. Chaque accessoire a été sélectionné pour sa durabilité et présenté dans une boîte rigide vert profond prête à offrir.',
    longDescEn:
      'A thoughtful gift box for a beginner, corporate golf day, or weekend trip with friends. Every essential inside is built to last and presented in a rigid deep-green keepsake box.',
    image: '/src/assets/images/shop_starter_kit_1798466901658.jpg',
    specs: [
      { labelFr: 'Tees inclus', labelEn: 'Tees included', valueFr: '50 tees en bambou biodégradable (70 mm)', valueEn: '50 biodegradable bamboo tees (70 mm)' },
      { labelFr: 'Serviette', labelEn: 'Towel', valueFr: 'Microfibre gaufrée 40 × 60 cm avec mousqueton', valueEn: '40 × 60 cm waffle microfiber with clip' },
      { labelFr: 'Relève-pitch', labelEn: 'Divot tool', valueFr: 'Alliage brossé + marque-balle aimanté', valueEn: 'Brushed metal with magnetic ball marker' },
      { labelFr: 'Carnet', labelEn: 'Logbook', valueFr: 'Carnet cousu 40 parties (notes & yardages)', valueEn: 'Stitched 40-round notes & yardage log' },
    ],
    inBoxFr: [
      'Coffret rigide AfricaGolf façon papeterie éditoriale',
      '50 tees bambou naturels',
      '1 serviette microfibre vert forêt',
      '1 relève-pitch en métal + 1 marque-balle',
      '1 carnet de parcours cousu à plat',
    ],
    inBoxEn: [
      'Rigid AfricaGolf keepsake gift box',
      '50 natural bamboo tees',
      '1 forest-green waffle microfiber towel',
      '1 brushed metal divot tool + ball marker',
      '1 stitched flat-lay course logbook',
    ],
    careFr: 'Serviette lavable en machine à 30 °C. Essuyer le relève-pitch à sec pour préserver la finition brossée.',
    careEn: 'Towel is machine washable at 30 °C. Wipe the metal divot tool dry after damp rounds.',
    relatedIds: ['balls-pro-tour', 'cap-sun-terracotta', 'glove-allweather'],
  },
  {
    id: 'cap-sun-terracotta',
    sku: 'AG-TEX-011',
    nameFr: 'Casquette technique Terracotta / Vert',
    nameEn: 'Performance Cap — Terracotta / Deep Green',
    category: 'Gants & Textiles',
    priceEur: 24,
    priceFcfa: 15500,
    brand: 'AfricaGolf Studio',
    stock: 31,
    descFr: 'Bandeau absorbant, visière courbée anti-éblouissement et réglage arrière.',
    descEn: 'Sweat-wicking band, curved anti-glare brim and adjustable strap.',
    longDescFr:
      'Pensée pour les départs ensoleillés de midi, cette casquette 6 panneaux associe une couronne légère respirante à un dessous de visière sombre qui limite les reflets. Le bandeau frontal absorbe rapidement la transpiration sans marquer.',
    longDescEn:
      'Built for bright midday tee times, this 6-panel cap pairs a lightweight breathable crown with a dark under-bill that cuts glare. The soft sweatband wicks moisture without leaving marks.',
    image: '/src/assets/images/shop_golf_cap_1798466901279.jpg',
    options: [
      {
        id: 'color',
        labelFr: 'Coloris',
        labelEn: 'Colorway',
        choices: [
          { value: 'Terracotta', labelFr: 'Terracotta', labelEn: 'Terracotta' },
          { value: 'Vert Profond', labelFr: 'Vert Profond', labelEn: 'Deep Green' },
        ],
      },
    ],
    specs: [
      { labelFr: 'Tissu', labelEn: 'Material', valueFr: 'Nylon micro-tissé déperlant ultra-léger', valueEn: 'Ultra-light water-repellent nylon' },
      { labelFr: 'Taille', labelEn: 'Sizing', valueFr: 'Unique réglable (55 à 61 cm)', valueEn: 'One size adjustable (55–61 cm)' },
      { labelFr: 'Protection', labelEn: 'Sun guard', valueFr: 'Visière courbée anti-reflet sombre', valueEn: 'Curved dark under-brim anti-glare' },
      { labelFr: 'Bandeau interne', labelEn: 'Sweatband', valueFr: 'Mousse séchage rapide anti-odeur', valueEn: 'Quick-dry moisture-wicking band' },
    ],
    inBoxFr: [
      '1 casquette technique livrée dans sa coque de protection souple',
    ],
    inBoxEn: [
      '1 performance cap shipped in a protective sleeve',
    ],
    careFr: 'Nettoyage à la main à l’eau tiède savonneuse. Laisser sécher naturellement loin d’une source de chaleur directe.',
    careEn: 'Hand wash gently in lukewarm soapy water. Air dry away from direct heat.',
    relatedIds: ['polo-edition-lagune', 'glove-allweather', 'kit-debutant-9'],
  },
  {
    id: 'wedge-sand-56',
    sku: 'AG-CLB-056',
    nameFr: 'Wedge 56° — Semelle spéciale sable fin',
    nameEn: '56° Wedge — Fine Sand Bounce Sole',
    category: 'Sacs & Clubs',
    priceEur: 115,
    priceFcfa: 75000,
    brand: 'TourCraft',
    stock: 9,
    descFr: 'Loft 56°, bounce 12° équilibré pour sortir proprement des bunkers tropicaux.',
    descEn: '56° loft with balanced 12° bounce tailored for soft coastal & tropical sand.',
    longDescFr:
      'Usiné en acier doux brossé anti-éblouissement, ce sand wedge de 56° dispose d’une semelle large à 12° de rebond qui évite de s’enfouir dans le sable fin des parcours côtiers. Ses stries horizontales fraisées offrent un contrôle fiable de 20 à 80 mètres.',
    longDescEn:
      'Crafted in brushed anti-glare soft steel, this 56° sand wedge features a balanced 12° bounce sole designed to glide smoothly through soft coastal bunkers without digging. Precision-milled horizontal grooves deliver consistent control from 20 to 80 meters.',
    image: '/src/assets/images/shop_sand_wedge_clean_1798466938455.jpg',
    options: [
      {
        id: 'hand',
        labelFr: 'Latéralité',
        labelEn: 'Dexterity',
        choices: [
          { value: 'Droitier (RH)', labelFr: 'Droitier (RH)', labelEn: 'Right Hand (RH)' },
          { value: 'Gaucher (LH)', labelFr: 'Gaucher (LH)', labelEn: 'Left Hand (LH)' },
        ],
      },
      {
        id: 'bounce',
        labelFr: 'Bounce',
        labelEn: 'Bounce',
        choices: [
          { value: '12° Sable fin', labelFr: '12° Sable fin', labelEn: '12° Soft Sand' },
          { value: '10° Polyvalent', labelFr: '10° Polyvalent', labelEn: '10° All-Around' },
        ],
      },
    ],
    specs: [
      { labelFr: 'Loft / Lie', labelEn: 'Loft / Lie', valueFr: '56° / 64°', valueEn: '56° / 64°' },
      { labelFr: 'Semelle', labelEn: 'Sole grind', valueFr: 'Bounce 12° large arrondie anti-creusement', valueEn: '12° wide rounded anti-dig bounce' },
      { labelFr: 'Shaft', labelEn: 'Shaft', valueFr: 'Acier chromé Wedge Flex (118 g)', valueEn: 'Chrome steel Wedge Flex (118 g)' },
      { labelFr: 'Longueur & finition', labelEn: 'Length & finish', valueFr: '35,25" · Acier satiné anti-reflet', valueEn: '35.25" · Satin brushed anti-glare' },
    ],
    inBoxFr: [
      '1 Sand Wedge 56° monté avec grip standard texturé',
      'Protection de tête de transport amovible',
    ],
    inBoxEn: [
      '1 assembled 56° Sand Wedge with textured standard grip',
      'Removable transit head cover',
    ],
    careFr: 'Brosser délicatement les stries après chaque coup dans le sable ou le rough humide et sécher le shaft avant de remettre le club au sac.',
    careEn: 'Gently brush face grooves after sand or rough shots and wipe the shaft dry before bagging.',
    relatedIds: ['balls-pro-tour', 'bag-stand-light', 'rangefinder-compact'],
  },
];

export const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: 'cinetpay',
    name: 'CinetPay',
    regionFr: 'Afrique de l’Ouest & Centrale',
    regionEn: 'West & Central Africa',
    detailFr: 'Agrégateur officiel : Orange Money, Wave, MTN MoMo, Moov Money & cartes',
    detailEn: 'Unified gateway: Orange Money, Wave, MTN MoMo, Moov Money & cards',
    kind: 'aggregator',
    accent: 'bg-[#092817] text-white',
  },
  {
    id: 'wave',
    name: 'Wave',
    regionFr: 'CI · SN · ML · BF',
    regionEn: 'CI · SN · ML · BF',
    detailFr: 'Paiement instantané par QR code ou numéro mobile',
    detailEn: 'Instant mobile payment via QR code or phone number',
    kind: 'mobile',
    accent: 'bg-[#1D4ED8] text-white',
  },
  {
    id: 'orange-money',
    name: 'Orange Money',
    regionFr: 'Afrique francophone',
    regionEn: 'Francophone Africa',
    detailFr: 'Validation rapide par code USSD ou application Max it',
    detailEn: 'Fast confirmation via USSD code or Orange app',
    kind: 'mobile',
    accent: 'bg-[#B33F0B] text-white',
  },
  {
    id: 'mtn-momo',
    name: 'MTN Mobile Money',
    regionFr: 'CI · CM · GH · UG · BJ',
    regionEn: 'CI · CM · GH · UG · BJ',
    detailFr: 'Prélèvement sécurisé validé sur votre mobile',
    detailEn: 'Secure mobile money prompt approved on your phone',
    kind: 'mobile',
    accent: 'bg-[#7C4803] text-white',
  },
  {
    id: 'mpesa',
    name: 'M-Pesa',
    regionFr: 'Kenya · Tanzanie',
    regionEn: 'Kenya · Tanzania',
    detailFr: 'Leader d’Afrique de l’Est — confirmation STK Push',
    detailEn: 'East Africa leader — instant STK Push checkout',
    kind: 'mobile',
    accent: 'bg-[#165335] text-white',
  },
  {
    id: 'paystack-flutterwave',
    name: 'Paystack / Flutterwave',
    regionFr: 'NG · GH · ZA · KE',
    regionEn: 'NG · GH · ZA · KE',
    detailFr: 'Cartes locales, virements bancaires et portefeuilles africains',
    detailEn: 'Local cards, bank transfers and African mobile wallets',
    kind: 'aggregator',
    accent: 'bg-[#0F1F16] text-white',
  },
  {
    id: 'stripe',
    name: 'Stripe',
    regionFr: 'International & diaspora',
    regionEn: 'International & diaspora',
    detailFr: 'Visa, Mastercard, Apple Pay & Google Pay',
    detailEn: 'Visa, Mastercard, Apple Pay & Google Pay',
    kind: 'card',
    accent: 'bg-[#312E81] text-white',
  },
  {
    id: 'paypal',
    name: 'PayPal',
    regionFr: 'International & diaspora',
    regionEn: 'International & diaspora',
    detailFr: 'Paiement express en EUR / USD sans saisir vos coordonnées bancaires',
    detailEn: 'Express EUR / USD checkout without sharing card details',
    kind: 'card',
    accent: 'bg-[#1E3A8A] text-white',
  },
];

export const SHOP_CATEGORIES: ('Tous' | ShopCategory)[] = [
  'Tous',
  'Balles',
  'Gants & Textiles',
  'Accessoires',
  'Sacs & Clubs',
  'Coffrets',
];
