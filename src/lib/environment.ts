/**
 * Detects whether the app is running inside the Google AI Studio development environment.
 * Always returns false on GitHub Pages (*.github.io) and public web deployments.
 */
export function isInsideAiStudio(): boolean {
  if (typeof window === 'undefined') return false;

  const host = window.location.hostname.toLowerCase();

  // Strictly forbid Dev Menu on GitHub Pages or public shared URLs
  if (host.endsWith('.github.io')) return false;
  if (/^ais-pre-[a-z0-9-]+\.run\.app$/i.test(host)) {
    return isFramedByAiStudio();
  }

  const isLocalDev = host === 'localhost' || host === '127.0.0.1';
  const isAiStudioDevHost = /^ais-dev-[a-z0-9-]+\.run\.app$/i.test(host);

  return isLocalDev || isAiStudioDevHost || isFramedByAiStudio();
}

function isFramedByAiStudio(): boolean {
  try {
    const origins = Array.from(window.location.ancestorOrigins || []);
    if (origins.some((origin) => origin.includes('aistudio.google.com'))) {
      return true;
    }
  } catch {
    // Ignore cross-origin access errors
  }

  if (typeof document !== 'undefined' && document.referrer) {
    return document.referrer.includes('aistudio.google.com');
  }

  return false;
}
