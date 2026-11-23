import heroImage from '../assets/images/hero_destino_mexico_1795455557417.jpg';

// Datos simulados de demostración alineados estrictamente con PROJECT_SPEC.md v1.0.1.
// No representan consultas reales a bases de datos ni disponibilidad real.

export type ScreenId =
  | 'inicio'
  | 'alojamientos'
  | 'detalle'
  | 'recomendaciones'
  | 'carrito'
  | 'arquitectura'
  | 'sistema';

export type ViewportMode = 'desktop' | 'mobile';
export type UiStateMode = 'normal' | 'loading' | 'empty' | 'error';

export interface MockAccommodation {
  id: string; // La API pública expone exclusivamente `id` (mapeado desde `_id` en MongoDB)
  name: string;
  type: 'cabana' | 'villa' | 'loft';
  typeLabel: string;
  location: {
    country: string;
    city: string;
  };
  pricePerNight: number;
  currency: 'MXN';
  capacity: number;
  amenities: string[];
  petsAllowed: boolean;
  images: string[];
  extras: Record<string, string | boolean | number>;
  description: string;
}

export interface UserSummary {
  id: string;
  name: string;
}

export interface Restaurant {
  id: string;
  name: string;
  city: string;
  cuisine: string;
}

export interface SecondDegreeFriend extends UserSummary {
  connectedVia: UserSummary[];
}

export interface NetworkResponse {
  user: UserSummary;
  directFriends: UserSummary[];
  secondDegreeFriends: SecondDegreeFriend[];
}

export interface RestaurantRecommendationResponse {
  restaurant: Restaurant;
  likedBySecondDegreeFriends: SecondDegreeFriend[];
}

export interface CartItem {
  itemId: string;
  accommodationId: string;
  name: string;
  image: string;
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  pricePerNight: number;
  currency: 'MXN';
  subtotal: number;
}

export interface CartSnapshot {
  userId: string;
  items: CartItem[];
  total: number;
  currency: 'MXN';
  updatedAt: string;
}

export const DEMO_USER: UserSummary = {
  id: 'user-001',
  name: 'Viajero Demo',
};

export const HERO_IMAGE = heroImage;

export const MOCK_ACCOMMODATIONS: MockAccommodation[] = [
  {
    id: 'acc-001',
    name: 'Casa del Bosque',
    type: 'cabana',
    typeLabel: 'Cabaña',
    location: { country: 'México', city: 'Orizaba' },
    pricePerNight: 1350,
    currency: 'MXN',
    capacity: 4,
    amenities: ['Wi-Fi', 'Estacionamiento', 'Cocina equipada'],
    petsAllowed: true,
    images: ['/src/assets/images/acc_casa_bosque_1795455557233.jpg'],
    extras: {
      fireplace: true,
      breakfastIncluded: false,
      mountainView: 'Pico de Orizaba',
    },
    description:
      'Cabaña de madera rodeada de bosque de niebla en Orizaba, equipada con chimenea de piedra, porche privado y vistas despejadas hacia la montaña.',
  },
  {
    id: 'acc-002',
    name: 'Villa Mar Azul',
    type: 'villa',
    typeLabel: 'Villa',
    location: { country: 'México', city: 'Tulum' },
    pricePerNight: 2800,
    currency: 'MXN',
    capacity: 6,
    amenities: ['Wi-Fi', 'Aire acondicionado', 'Estacionamiento'],
    petsAllowed: false,
    images: ['/src/assets/images/acc_villa_mar_azul_1795455558294.jpg'],
    extras: {
      pool: true,
      spa: true,
      beachAccess: 'Frente al mar',
    },
    description:
      'Villa costera luminosa con alberca infinita privada, área de spa y acceso directo a la playa caribeña para escapadas en grupo o familia.',
  },
  {
    id: 'acc-003',
    name: 'Loft Centro Histórico',
    type: 'loft',
    typeLabel: 'Loft',
    location: { country: 'México', city: 'Oaxaca' },
    pricePerNight: 1650,
    currency: 'MXN',
    capacity: 2,
    amenities: ['Wi-Fi', 'Espacio de trabajo', 'Cocina'],
    petsAllowed: true,
    images: ['/src/assets/images/acc_loft_oaxaca_1795455557940.jpg'],
    extras: {
      theme: 'Artesanal oaxaqueño',
      accessibleEntrance: true,
      privateTerrace: true,
    },
    description:
      'Loft arquitectónico a pasos del Centro Histórico de Oaxaca, con entrada accesible sin escalones y terraza privada con vista a las montañas.',
  },
];

export const EXTRAS_LABELS: Record<string, string> = {
  fireplace: 'Chimenea',
  breakfastIncluded: 'Desayuno incluido',
  mountainView: 'Vista panorámica',
  pool: 'Alberca privada',
  spa: 'Zona de spa',
  beachAccess: 'Acceso a playa',
  theme: 'Temática de diseño',
  accessibleEntrance: 'Entrada accesible',
  privateTerrace: 'Terraza privada',
};

export const MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: 'rest-001',
    name: 'La Terraza Orizaba',
    city: 'Orizaba',
    cuisine: 'Cocina regional veracruzana',
  },
  {
    id: 'rest-002',
    name: 'Cocina de Humo',
    city: 'Oaxaca',
    cuisine: 'Tradicional oaxaqueña',
  },
  {
    id: 'rest-003',
    name: 'Arrecife Vivo',
    city: 'Tulum',
    cuisine: 'Mariscos contemporáneos',
  },
];

export const MOCK_NETWORK: NetworkResponse = {
  user: DEMO_USER,
  directFriends: [
    { id: 'user-002', name: 'Ana López' },
    { id: 'user-003', name: 'Carlos Ruiz' },
  ],
  secondDegreeFriends: [
    {
      id: 'user-004',
      name: 'Sofía Navarro',
      connectedVia: [
        { id: 'user-002', name: 'Ana López' },
        { id: 'user-003', name: 'Carlos Ruiz' },
      ],
    },
    {
      id: 'user-005',
      name: 'Mateo Vega',
      connectedVia: [{ id: 'user-002', name: 'Ana López' }],
    },
  ],
};

export const MOCK_RECOMMENDATIONS_BY_RESTAURANT: Record<string, RestaurantRecommendationResponse> = {
  'rest-001': {
    restaurant: MOCK_RESTAURANTS[0],
    likedBySecondDegreeFriends: [
      {
        id: 'user-004',
        name: 'Sofía Navarro',
        connectedVia: [
          { id: 'user-002', name: 'Ana López' },
          { id: 'user-003', name: 'Carlos Ruiz' },
        ],
      },
      {
        id: 'user-005',
        name: 'Mateo Vega',
        connectedVia: [{ id: 'user-002', name: 'Ana López' }],
      },
    ],
  },
  'rest-002': {
    restaurant: MOCK_RESTAURANTS[1],
    likedBySecondDegreeFriends: [
      {
        id: 'user-005',
        name: 'Mateo Vega',
        connectedVia: [{ id: 'user-002', name: 'Ana López' }],
      },
    ],
  },
  'rest-003': {
    restaurant: MOCK_RESTAURANTS[2],
    likedBySecondDegreeFriends: [],
  },
};

export const MOCK_UNIDIRECTIONAL_FOLLOWING: UserSummary[] = [
  { id: 'user-006', name: 'Elena Torres (solo tú la sigues)' },
];

export const MOCK_CART_RESPONSE: { cart: CartSnapshot; ttlSeconds: number } = {
  cart: {
    userId: 'user-001',
    items: [
      {
        itemId: 'item-001',
        accommodationId: 'acc-001',
        name: 'Casa del Bosque',
        image: '/src/assets/images/acc_casa_bosque_1795455557233.jpg',
        city: 'Orizaba, México',
        checkIn: '2026-12-10',
        checkOut: '2026-12-13',
        guests: 2,
        nights: 3,
        pricePerNight: 1350,
        currency: 'MXN',
        subtotal: 4050,
      },
    ],
    total: 4050,
    currency: 'MXN',
    updatedAt: '2026-11-23T16:00:00.000Z',
  },
  ttlSeconds: 3522,
};
