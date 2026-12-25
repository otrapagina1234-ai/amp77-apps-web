import { isInsideAiStudio } from './environment';
import type { AppCatalogItem } from '../types/app';

const PUBLIC_SITE_ORIGIN = 'https://otrapagina1234-ai.github.io';

const STATIC_SHARE_CARD_IDS = new Set([
  'fichaje-facil',
  'teletdt-espana',
  'ruta-express',
  'migopdf',
]);

export type ShareTarget =
  | { kind: 'page' }
  | { kind: 'app'; app: AppCatalogItem };

function getPublicBaseUrl(): string {
  if (typeof window === 'undefined') return `${PUBLIC_SITE_ORIGIN}/`;
  const host = window.location.hostname.toLowerCase();
  const isNonPublicHost =
    isInsideAiStudio() ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.run.app') ||
    host.endsWith('.ai.studio');

  if (isNonPublicHost) return `${PUBLIC_SITE_ORIGIN}/`;
  return `${window.location.origin}${window.location.pathname}`;
}

export function getPageShareUrl(): string {
  return getPublicBaseUrl();
}

export function getAppShareUrl(appId: string): string {
  const base = getPublicBaseUrl().replace(/\/?$/, '/');
  if (STATIC_SHARE_CARD_IDS.has(appId)) {
    return `${base}apps/${encodeURIComponent(appId)}/`;
  }
  const url = new URL(base);
  url.searchParams.set('app', appId);
  url.hash = '';
  return url.toString();
}

const APP_HOOKS: Record<string, string> = {
  'fichaje-facil':
    '¿Cansado de complicarte con tu control horario? Con Fichaje Facil fichas en 1 toque y sacas el informe al instante. ¡Pruébala gratis y dinos qué te parece!',
  'teletdt-espana':
    '¡Toda la TDT y la radio de España en el bolsillo! TeleTDT va rápida, clara y con guía de canales. Échale un ojo y cuéntanos qué mejorarías:',
  'ruta-express':
    '¡Ya está en Google Play! Organiza tus escapadas y guarda tus rutas incluso sin conexión con RutaExpress. Si la pruebas, tu reseña nos ayuda un montón:',
  migopdf:
    'Une, comprime y firma PDFs en segundos sin crear cuentas con MigoPDF. Estamos buscando testers antes de lanzarla: ¿te animas a probarla?',
};

export function getShareMetadata(target: ShareTarget): {
  title: string;
  text: string;
  shortText: string;
  footer: string;
  url: string;
} {
  if (target.kind === 'page') {
    const url = getPageShareUrl();
    return {
      title: 'AMP77 Apps — Aplicaciones Android',
      text: 'Apps Android útiles, rápidas y gratis en Google Play. Somos un canal nuevo: prueba alguna y dinos qué mejorarías 👇',
      shortText: 'Apps Android útiles y gratis en Google Play. ¡Pruébalas y cuéntanos qué mejorar! 🚀',
      footer: '¡Gracias por apoyar un proyecto nuevo!',
      url,
    };
  }

  const url = getAppShareUrl(target.app.id);
  const customHook = APP_HOOKS[target.app.id];
  const isClosedTest = Boolean(target.app.testingUrl && !target.app.disponible);
  const text = customHook
    ? customHook
    : isClosedTest
      ? `¡Prueba antes que nadie ${target.app.nombre}! Está en prueba cerrada en Google Play y tu opinión nos ayuda mucho:`
      : `Descubre ${target.app.nombre} para Android. ${target.app.descripcion} ¡Si la pruebas, nos ayudas con tu reseña!`;

  return {
    title: `${target.app.nombre} — AMP77 Apps`,
    text,
    shortText: customHook || `Prueba ${target.app.nombre} de AMP77 Apps:`,
    footer: '',
    url,
  };
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  if (typeof document === 'undefined') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

export function getExternalShareLinks(
  shortText: string,
  text: string,
  url: string,
  footer = ''
) {
  const fullMessage = footer ? `${text}\n${url}\n\n${footer}` : `${text}\n${url}`;
  const telegramText = footer ? `${text}\n\n${footer}` : text;
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(fullMessage)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(telegramText)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shortText)}&url=${encodeURIComponent(url)}`,
  };
}
