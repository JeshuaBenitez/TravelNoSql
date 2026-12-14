import casaBosqueImage from '../assets/images/acc_casa_bosque_1795455557233.jpg';
import heroDestinationImage from '../assets/images/hero_destino_mexico_1795455557417.jpg';
import loftImage from '../assets/images/acc_loft_oaxaca_1795455557940.jpg';
import villaImage from '../assets/images/acc_villa_mar_azul_1795455558294.jpg';

const imageById: Record<string, string> = { 'acc-001': casaBosqueImage, 'acc-002': loftImage, 'acc-003': villaImage };
export const heroImage = heroDestinationImage;
export function accommodationImage(id: string, images: string[] = []) { return imageById[id] ?? images[0] ?? '/assets/placeholder-accommodation.svg'; }
export const extrasLabels: Record<string, string> = { fireplace: 'Chimenea', breakfastIncluded: 'Desayuno incluido', mountainView: 'Vista panorámica', pool: 'Alberca privada', spa: 'Zona de spa', beachAccess: 'Acceso a playa', theme: 'Temática de diseño', accessibleEntrance: 'Entrada accesible', privateTerrace: 'Terraza privada' };
export function typeLabel(type: string) { const labels: Record<string, string> = { cabana: 'Cabaña', hotel: 'Hotel', villa: 'Villa', loft: 'Loft' }; return labels[type] ?? type; }
