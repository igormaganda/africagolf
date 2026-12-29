/** Coordonnées GPS réelles des parcours, boutiques et coachs d'AfricaGolf */
export interface LatLng {
  lat: number;
  lng: number;
}

export const LISTING_COORDS: Record<string, LatLng> = {
  // Clubs & Boutiques
  'ivoire-golf-club': { lat: 5.3248, lng: -3.9936 },
  'atelier-fairway-abidjan': { lat: 5.3515, lng: -4.0112 },
  'royal-golf-dar-es-salam': { lat: 33.9498, lng: -6.8296 },
  'golf-des-almadies-dakar': { lat: 14.7429, lng: -17.5236 },
  'ile-aux-cerfs-golf': { lat: -20.2736, lng: 57.8012 },
  'leopard-creek': { lat: -25.4517, lng: 31.5476 },
  'muthaiga-golf-club': { lat: -1.2587, lng: 36.8357 },
  'golf-de-nouakchott': { lat: 18.0858, lng: -15.9785 },

  // Coachs (légèrement décalés pour éviter la superposition des repères)
  'moussa-diagne': { lat: 14.7265, lng: -17.4985 },
  'kouadio-yao': { lat: 5.3390, lng: -3.9720 },
  'youssef-benali': { lat: 33.9680, lng: -6.8540 },
  'nadia-kamau': { lat: -1.2780, lng: 36.8190 },
  'thabo-mokoena': { lat: -33.9249, lng: 18.4241 },
  'jean-luc-ramdoo': { lat: -20.1932, lng: 57.7689 },
};

const CITY_FALLBACK: Record<string, LatLng> = {
  abidjan: { lat: 5.348, lng: -4.008 },
  dakar: { lat: 14.7167, lng: -17.4677 },
  rabat: { lat: 34.0209, lng: -6.8416 },
  marrakech: { lat: 31.6295, lng: -7.9811 },
  casablanca: { lat: 33.5731, lng: -7.5898 },
  nairobi: { lat: -1.2921, lng: 36.8219 },
  malelane: { lat: -25.4833, lng: 31.5167 },
  'le cap': { lat: -33.9249, lng: 18.4241 },
  'cape town': { lat: -33.9249, lng: 18.4241 },
  nouakchott: { lat: 18.0735, lng: -15.9582 },
  'trou d’eau douce': { lat: -20.2414, lng: 57.7897 },
  'poste de flacq': { lat: -20.1897, lng: 57.7623 },
  douala: { lat: 4.0511, lng: 9.7679 },
  yaounde: { lat: 3.848, lng: 11.5021 },
  accra: { lat: 5.6037, lng: -0.187 },
  lagos: { lat: 6.5244, lng: 3.3792 },
  kigali: { lat: -1.9441, lng: 30.0619 },
  tunis: { lat: 36.8065, lng: 10.1815 },
};

const REGION_FALLBACK: Record<string, LatLng> = {
  'Afrique de l’Ouest': { lat: 10.0, lng: -8.0 },
  'Afrique du Nord': { lat: 31.5, lng: -5.5 },
  'Afrique de l’Est': { lat: -1.2, lng: 36.8 },
  'Océan Indien': { lat: -20.2, lng: 57.5 },
  'Afrique Australe': { lat: -26.5, lng: 25.0 },
};

export function resolveListingCoords(
  id: string,
  city: string,
  region: string
): LatLng {
  if (LISTING_COORDS[id]) return LISTING_COORDS[id];
  const key = city.trim().toLowerCase();
  if (CITY_FALLBACK[key]) return CITY_FALLBACK[key];
  return REGION_FALLBACK[region] || { lat: 6.5, lng: 14.5 };
}
