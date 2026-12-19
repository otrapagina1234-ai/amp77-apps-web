export interface AppCatalogItem {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string;
  estado: string;
  disponible: boolean;
  destacada: boolean;
  orden: number;
  icono: string;
  playStore: string;
  testingUrl: string;
  videoYoutube: string;
  privacidad: string;
  createdBy?: string;
}

export type AppFormInput = Omit<AppCatalogItem, 'id' | 'createdBy'>;

export type CatalogFilter = 'todas' | 'disponibles' | 'pruebas';

export const ADMIN_EMAIL = 'otrapagina1234@gmail.com';
export const SUPPORT_EMAIL = 'otrapagina1234@gmail.com';
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@AMPAppsoficial';
export const AMP77_LOGO_URL =
  'https://yt3.googleusercontent.com/XpstEp7v2RddZBiKdzBC3xqEeoqA8rwg5iJON-MFUiKcbmYtdYhKOaZq_wB28gOwo5u-VBtTvko=s150-c-k-c0x00ffffff-no-rj';

export function getTesterRequestMailto(appName?: string): string {
  const subject = appName
    ? `Solicitud de acceso como tester — ${appName}`
    : 'Solicitud de acceso como tester — AMP77 Apps';
  const body = appName
    ? `Hola AMP77 Apps, quiero probar ${appName} en prueba cerrada. Mi correo de Google Play es: `
    : 'Hola AMP77 Apps, quiero unirme como tester a vuestras pruebas cerradas. Mi correo de Google Play es: ';
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const APP_CATEGORIES = [
  'Productividad',
  'Entretenimiento',
  'Viajes',
  'Utilidades',
  'Juegos',
] as const;

// Synchronized verbatim with firebase-blueprint.json and firestore.rules
export const APP_FIELD_LIMITS = {
  nombreMin: 1,
  nombreMax: 100,
  descripcionMin: 1,
  descripcionMax: 600,
  categoriaMin: 1,
  categoriaMax: 40,
  estadoMin: 1,
  estadoMax: 60,
  iconoMax: 500,
  playStoreMax: 500,
  testingUrlMax: 500,
  videoYoutubeMax: 300,
  privacidadMax: 500,
  ordenMin: 0,
  ordenMax: 9999,
} as const;

export function extractYoutubeId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function getYoutubeThumbnailUrl(url: string): string | null {
  const id = extractYoutubeId(url);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

export function getYoutubeEmbedUrl(url: string): string | null {
  const id = extractYoutubeId(url);
  return id ? `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0` : null;
}
