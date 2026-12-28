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

export function resolveStaticShareCardId(appId: string, appName = ''): string | null {
  if (STATIC_SHARE_CARD_IDS.has(appId)) return appId;
  const normalizedId = appId.toLowerCase();
  const normalizedName = appName.toLowerCase().replace(/\s+/g, '');

  for (const slug of STATIC_SHARE_CARD_IDS) {
    if (normalizedId.startsWith(`${slug}-`)) return slug;
  }
  if (normalizedName.includes('fichaje') || normalizedId.includes('fichaje')) return 'fichaje-facil';
  if (normalizedName.includes('teletdt') || normalizedId.includes('teletdt')) return 'teletdt-espana';
  if (normalizedName.includes('rutaexpress') || normalizedId.includes('ruta')) return 'ruta-express';
  if (normalizedName.includes('migopdf') || normalizedId.includes('migopdf')) return 'migopdf';
  return null;
}

export function getAppShareUrl(appId: string, appName = ''): string {
  const base = getPublicBaseUrl().replace(/\/?$/, '/');
  const cardSlug = resolveStaticShareCardId(appId, appName);
  if (cardSlug) {
    return `${base}apps/${encodeURIComponent(cardSlug)}/`;
  }
  const url = new URL(base);
  url.searchParams.set('app', appId);
  url.hash = '';
  return url.toString();
}

interface ShareCopy {
  postText: string;
  commentIntro: string;
  shortText: string;
}

const APP_COPY: Record<string, ShareCopy> = {
  'fichaje-facil': {
    postText: [
      '¿Sigues peleándote con hojas de Excel o papeles para llevar tu control horario? ⏱️',
      '',
      'Con Fichaje Facil registras tu jornada en 1 toque (turnos continuos, partidos o nocturnos), ves tu saldo de horas y mandas el informe en PDF o WhatsApp al instante.',
      '',
      'Es gratis para Android y acabo de dejaros un vídeo real de cómo funciona.',
      '👇 El enlace está en el primer comentario.',
    ].join('\n'),
    commentIntro: 'Aquí tienes Fichaje Facil y su vídeo demo:',
    shortText:
      'Ficha tu jornada en 1 toque y saca informes PDF/WhatsApp al instante con Fichaje Facil. Gratis en Android 👇',
  },
  'teletdt-espana': {
    postText: [
      '¿Te ha pasado querer ver un partido o el telediario en el móvil y toparte con apps lentas o llenas de líos? 📺',
      '',
      'Con TeleTDT llevas la TDT de España y la radio nacional en el bolsillo: carga rápido, tiene guía de programación EPG y puedes guardar tus canales favoritos en móvil o tablet.',
      '',
      'Gratis en Google Play y con vídeo para verla antes de bajarla.',
      '👇 Os dejo el enlace en el primer comentario.',
    ].join('\n'),
    commentIntro: 'Aquí tienes TeleTDT y su vídeo demo:',
    shortText:
      'Toda la TDT de España y la radio nacional en el móvil o tablet con TeleTDT. ¡Rápida, clara y gratis! 👇',
  },
  'ruta-express': {
    postText: [
      '¡Por fin salió en Google Play! 🎉',
      '',
      'Si te encanta improvisar escapadas, seguro que alguna vez te quedaste sin cobertura justo buscando tu ruta. Con RutaExpress organizas tu viaje y lo llevas todo guardado incluso offline.',
      '',
      'Ya está disponible gratis y vuestra reseña en Google Play me ayudaría un mundo a crecer.',
      '👇 El enlace directo está en el primer comentario.',
    ].join('\n'),
    commentIntro: 'Aquí tienes RutaExpress en mi web con su vídeo:',
    shortText:
      '¡RutaExpress ya está en Google Play! Organiza tus viajes y llévalos incluso sin conexión 👇',
  },
  migopdf: {
    postText: [
      '¿Solo querías firmar o comprimir un PDF y te pidieron registrarte y pagar? Qué rabia da eso 😅',
      '',
      'Estoy terminando MigoPDF para Android: une, comprime, divide y firma PDFs en segundos, gratis y sin crear cuentas.',
      '',
      'Ahora mismo está en prueba cerrada y busco gente que quiera probarla antes que nadie y decirme qué mejorar.',
      '👇 Os dejo el enlace para pedir acceso en el primer comentario.',
    ].join('\n'),
    commentIntro: 'Aquí tienes el vídeo de MigoPDF y el botón para pedir acceso:',
    shortText:
      'Une, comprime y firma PDFs en segundos sin crear cuentas con MigoPDF. ¡Buscamos testers antes del lanzamiento! 👇',
  },
};

export function getShareMetadata(target: ShareTarget): {
  title: string;
  postText: string;
  firstComment: string;
  shortText: string;
  url: string;
} {
  if (target.kind === 'page') {
    const url = getPageShareUrl();
    const postText = [
      '¿Harto de instalar apps llenas de menús raros, registros obligatorios o que no cumplen lo que prometen?',
      '',
      'Estoy creando mis propias apps gratis para Android: fichar en el trabajo en 1 toque, ver la TDT y la radio de España en directo, organizar escapadas sin conexión y manejar PDFs sin crear cuentas.',
      '',
      'Acabo de juntarlas todas en una sola web, con vídeos reales de cada una para que veas cómo van antes de bajarlas. Soy un proyecto pequeño y cada reseña u opinión vuestra me ayuda una barbaridad.',
      '',
      '👇 Os dejo el enlace en el primer comentario.',
    ].join('\n');

    return {
      title: 'AMP77 Apps — Aplicaciones Android',
      postText,
      firstComment: `Aquí tenéis la web con todas las apps y sus vídeos:\n${url}\n\nSi probáis alguna, contadme qué tal os va o qué mejoraríais 🙌`,
      shortText:
        'Apps Android útiles, rápidas y gratis en Google Play (con vídeo demo de cada una). ¡Pruébalas y cuéntanos qué mejorar! 👇',
      url,
    };
  }

  const url = getAppShareUrl(target.app.id, target.app.nombre);
  const cardSlug = resolveStaticShareCardId(target.app.id, target.app.nombre);
  const custom = cardSlug ? APP_COPY[cardSlug] : undefined;
  const isClosedTest = Boolean(target.app.testingUrl && !target.app.disponible);

  if (custom) {
    const commentClosing = isClosedTest
      ? 'Pide acceso con tu correo de Google Play y te añado enseguida 🙌'
      : 'Si la pruebas, déjanos tu reseña en Google Play o cuéntanos qué mejorarías 🙌';
    return {
      title: `${target.app.nombre} — AMP77 Apps`,
      postText: custom.postText,
      firstComment: `${custom.commentIntro}\n${url}\n\n${commentClosing}`,
      shortText: custom.shortText,
      url,
    };
  }

  const fallbackPost = isClosedTest
    ? [
        `¿Quieres probar ${target.app.nombre} antes que nadie? 🚀`,
        '',
        target.app.descripcion,
        '',
        'Está en prueba cerrada en Google Play y tu opinión nos ayuda muchísimo a pulirla antes del lanzamiento.',
        '👇 Te dejo el enlace en el primer comentario.',
      ].join('\n')
    : [
        `Una app práctica y sin rodeos para tu Android: ${target.app.nombre} ✨`,
        '',
        target.app.descripcion,
        '',
        'Gratis en Google Play y con vídeo real para verla antes de instalar.',
        '👇 Te dejo el enlace en el primer comentario.',
      ].join('\n');

  const fallbackComment = isClosedTest
    ? `Aquí tienes ${target.app.nombre} y el botón para pedir acceso:\n${url}\n\n¡Cualquier sugerencia es bienvenida! 🙌`
    : `Aquí tienes ${target.app.nombre} y su vídeo demo:\n${url}\n\nSi la pruebas, tu reseña en Google Play nos ayuda un montón 🙌`;

  return {
    title: `${target.app.nombre} — AMP77 Apps`,
    postText: fallbackPost,
    firstComment: fallbackComment,
    shortText: isClosedTest
      ? `¡Prueba antes que nadie ${target.app.nombre}! En prueba cerrada en Google Play 👇`
      : `Descubre ${target.app.nombre} gratis para Android 👇`,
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

export function getExternalShareLinks(shortText: string, url: string) {
  const fullMessage = `${shortText}\n${url}`;
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(fullMessage)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(shortText)}`,
    youtube: 'https://www.youtube.com/@AMPAppsoficial',
  };
}
