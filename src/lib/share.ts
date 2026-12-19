import type { AppCatalogItem } from '../types/app';

export type ShareTarget =
  | { kind: 'page' }
  | { kind: 'app'; app: AppCatalogItem };

export function getPageShareUrl(): string {
  if (typeof window === 'undefined') return 'https://otrapagina1234-ai.github.io/';
  const url = new URL(window.location.href);
  url.searchParams.delete('app');
  url.hash = '';
  return url.toString();
}

export function getAppShareUrl(appId: string): string {
  if (typeof window === 'undefined') {
    return `https://otrapagina1234-ai.github.io/?app=${encodeURIComponent(appId)}`;
  }
  const url = new URL(window.location.href);
  url.searchParams.set('app', appId);
  url.hash = '';
  return url.toString();
}

export function getShareMetadata(target: ShareTarget): {
  title: string;
  text: string;
  url: string;
} {
  if (target.kind === 'page') {
    return {
      title: 'AMP77 Apps — Aplicaciones Android',
      text: 'Descubre el catálogo oficial de aplicaciones Android de AMP77 Apps y sus vídeos en YouTube.',
      url: getPageShareUrl(),
    };
  }

  return {
    title: `${target.app.nombre} — AMP77 Apps`,
    text: `${target.app.nombre}: ${target.app.descripcion}`,
    url: getAppShareUrl(target.app.id),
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

export function getExternalShareLinks(title: string, text: string, url: string) {
  const fullMessage = `${title}\n${url}`;
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(fullMessage)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
    x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
  };
}
