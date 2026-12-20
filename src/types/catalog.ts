export const OWNER_EMAIL = 'safrizal.cahya@adm.dinus.ac.id';

export const WEATHER_MOODS = [
  'Hujan',
  'Panas',
  'Cerah',
  'Lautan Awan',
  'Kabut',
  'Momen Lucu',
  'Sunrise',
  'Sunset',
] as const;

export type WeatherMood = (typeof WEATHER_MOODS)[number];

export const VALIDATION_LIMITS = {
  idMax: 80,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  titleMax: 100,
  taglineMax: 240,
  introNoteMax: 1200,
  mountainNameMax: 80,
  subtitleMax: 140,
  regionMax: 100,
  storySummaryMax: 1500,
  funnyHighlightMax: 600,
  captionMax: 1200,
  dateLabelMax: 40,
  imageUrlMax: 600,
  weatherTagsMax: 6,
  weatherTagItemMax: 30,
  photoSlotCountMax: 40,
  elevationMax: 9000,
} as const;

export interface CatalogSettings {
  title: string;
  tagline: string;
  introNote: string;
  seeded: boolean;
  isPublic: boolean;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Mountain {
  id: string;
  name: string;
  subtitle: string;
  elevation: number;
  region: string;
  orderIndex: number;
  isOrigin: boolean;
  isPublic: boolean;
  storySummary: string;
  funnyHighlight: string;
  weatherTags: string[];
  coverImageUrl: string;
  accentHue: string;
  hikeDate: string;
  photoSlotCount: number;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PhotoSlot {
  id: string;
  mountainId: string;
  slotOrder: number;
  title: string;
  caption: string;
  weatherMood: WeatherMood;
  dateLabel: string;
  imageUrl: string;
  isPlaceholder: boolean;
  isPublic: boolean;
  ownerId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ActiveView = 'portal' | 'index' | 'origin' | 'manage';
