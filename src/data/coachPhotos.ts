import { IMAGES } from './africgolfData';

/** Portraits éditoriaux des coachs certifiés AfricaGolf */
export const COACH_PHOTOS: Record<string, string> = {
  'moussa-diagne': '/src/assets/images/coach_moussa_dakar_1798472541486.jpg',
  'kouadio-yao': '/src/assets/images/coach_kouadio_abidjan_1798472540973.jpg',
  'youssef-benali': '/src/assets/images/coach_youssef_rabat_1798472541256.jpg',
  'nadia-kamau': '/src/assets/images/coach_nadia_nairobi_1798472541934.jpg',
  'thabo-mokoena': '/src/assets/images/coach_thabo_capetown_1798472542780.jpg',
  'jean-luc-ramdoo': IMAGES.mauritiusCoast,
};

export function getCoachPhoto(coachId: string): string {
  return COACH_PHOTOS[coachId] || IMAGES.heroFairway;
}
