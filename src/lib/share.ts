import { isInsideAiStudio } from './environment';
import type { AppCatalogItem } from '../types/app';

const PUBLIC_SITE_ORIGIN = 'https://otrapagina1234-ai.github.io';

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
  const url = new URL(getPublicBaseUrl());
  url.searchParams.set('app', appId);
  url.hash = '';
  return url.toString();
}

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
      text: [
        '¡Hola! Estamos empezando con AMP77 Apps, un pequeño proyecto y canal nuevo donde creamos aplicaciones prácticas y gratuitas para Android.',
        '',
        'Si te apetece echar un vistazo, probar alguna y dejarnos una reseña en Google Play o tu opinión sobre qué podríamos mejorar, nos ayudarías muchísimo 🙌',
        '',
        'Aquí puedes ver todas las apps y sus vídeos de prueba:',
      ].join('\n'),
      shortText:
        'Estamos empezando con AMP77 Apps 🚀 Si pruebas alguna app y nos dejas tu opinión o reseña en Google Play, nos ayudas mucho. ¡Felices fiestas y próspero Año Nuevo! 🎄✨',
      footer:
        '¡Y aprovechamos para desearos unas muy felices fiestas y un próspero Año Nuevo lleno de salud, paz e ilusión! 🎄✨',
      url,
    };
  }

  const url = getAppShareUrl(target.app.id);
  const isClosedTest = Boolean(target.app.testingUrl && !target.app.disponible);
  const closing = isClosedTest
    ? 'Está en prueba cerrada en Google Play y nos vendría genial tu ayuda probándola y contándonos qué mejorarías.'
    : 'Si la pruebas y nos dejas una reseña en Google Play o nos dices qué mejorarías, nos ayudarías un montón 🙌';

  return {
    title: `${target.app.nombre} — AMP77 Apps`,
    text: [
      `¡Hola! Te comparto ${target.app.nombre}, una app Android de nuestro nuevo canal AMP77 Apps.`,
      '',
      target.app.descripcion,
      '',
      closing,
    ].join('\n'),
    shortText: `Te comparto ${target.app.nombre} de AMP77 Apps. ¡Gracias por probarla y felices fiestas! 🎄✨`,
    footer:
      '¡Felices fiestas y un muy feliz Año Nuevo lleno de salud y buenos momentos! 🎄✨',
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
  const fullMessage = footer ? `${text}\n${url}\n\n${footer}` : `${text}\n\n${url}`;
  const telegramText = footer ? `${text}\n\n${footer}` : text;
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(fullMessage)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(telegramText)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shortText)}&url=${encodeURIComponent(url)}`,
  };
}
