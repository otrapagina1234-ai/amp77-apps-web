import { useEffect, useState } from 'react';
import { Check, Copy, Share2, X } from 'lucide-react';
import {
  copyTextToClipboard,
  getExternalShareLinks,
  getShareMetadata,
  type ShareTarget,
} from '../lib/share';
import { AppIcon } from './AppIcon';

interface ShareModalProps {
  target: ShareTarget;
  onClose: () => void;
}

export function ShareModal({ target, onClose }: ShareModalProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedPost, setCopiedPost] = useState(false);
  const [copiedComment, setCopiedComment] = useState(false);
  const [copiedPlay, setCopiedPlay] = useState(false);

  const { title, postText, firstComment, shortText, url } = getShareMetadata(target);
  const externalLinks = getExternalShareLinks(shortText, url);
  const canUseNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  async function handleCopyUrl() {
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  }

  async function handleCopyPost() {
    const ok = await copyTextToClipboard(postText);
    if (ok) {
      setCopiedPost(true);
      setTimeout(() => setCopiedPost(false), 2200);
    }
  }

  async function handleCopyComment() {
    const ok = await copyTextToClipboard(firstComment);
    if (ok) {
      setCopiedComment(true);
      setTimeout(() => setCopiedComment(false), 2200);
    }
  }

  async function handleCopyPlayStore(playUrl: string) {
    const ok = await copyTextToClipboard(playUrl);
    if (ok) {
      setCopiedPlay(true);
      setTimeout(() => setCopiedPlay(false), 2000);
    }
  }

  async function handleNativeShare() {
    if (!canUseNativeShare) return;
    try {
      await navigator.share({ title, text: shortText, url });
    } catch {
      // User cancelled or iframe blocked native share; modal remains open with copy/social options
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        target.kind === 'page'
          ? 'Compartir catálogo AMP77 Apps'
          : `Compartir ${target.app.nombre}`
      }
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h3 className="font-display text-lg font-bold text-slate-900">
            {target.kind === 'page' ? 'Compartir página' : 'Compartir aplicación'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de compartir"
            className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Preview header */}
          <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            {target.kind === 'app' ? (
              <AppIcon src={target.app.icono} name={target.app.nombre} size="sm" />
            ) : (
              <img
                src="./amp77-logo.jpg"
                alt="Logotipo de AMP77 Apps"
                className="w-11 h-11 rounded-xl object-cover shrink-0 border border-slate-200"
              />
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">
                {target.kind === 'app' ? target.app.nombre : 'AMP77 Apps'}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {target.kind === 'app'
                  ? `${target.app.categoria} · ${target.app.estado}`
                  : 'Catálogo oficial de aplicaciones Android'}
              </p>
            </div>
          </div>

          {/* 1. Main post text (no link, high hook) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="share-post-text"
                className="block text-xs font-semibold text-slate-700"
              >
                1. Texto principal (sin enlace)
              </label>
              <button
                type="button"
                onClick={handleCopyPost}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] transition-colors whitespace-nowrap shrink-0"
              >
                {copiedPost ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar texto</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              id="share-post-text"
              readOnly
              rows={4}
              value={postText}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full px-3 py-2 text-xs leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none resize-none"
            />
          </div>

          {/* 2. First comment (with direct link) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="share-first-comment"
                className="block text-xs font-semibold text-slate-700"
              >
                2. Primer comentario (con enlace)
              </label>
              <button
                type="button"
                onClick={handleCopyComment}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedComment ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar comentario</span>
                  </>
                )}
              </button>
            </div>
            <textarea
              id="share-first-comment"
              readOnly
              rows={3}
              value={firstComment}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full px-3 py-2 text-xs leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none resize-none"
            />
          </div>

          {/* Share URL copy box */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700">
              {target.kind === 'app' ? 'Solo enlace directo' : 'Solo enlace del catálogo'}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={url}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Enlace para compartir"
                className="flex-1 min-w-0 px-3 py-2 text-xs font-mono text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Optional tester opt-in link copy when sharing a closed-testing app */}
          {target.kind === 'app' && target.app.testingUrl && (
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-500">Enlace para ser tester</span>
              <button
                type="button"
                onClick={() => handleCopyPlayStore(target.app.testingUrl)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006B68] hover:underline whitespace-nowrap shrink-0"
              >
                {copiedPlay ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Enlace copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar enlace de prueba cerrada</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Optional Google Play direct link copy when sharing a live app */}
          {target.kind === 'app' && target.app.playStore && !target.app.testingUrl && (
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs text-slate-500">Enlace de Google Play</span>
              <button
                type="button"
                onClick={() => handleCopyPlayStore(target.app.playStore)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006B68] hover:underline whitespace-nowrap shrink-0"
              >
                {copiedPlay ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Enlace Play copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar enlace de Google Play</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Direct social channels */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-700">Enviar por</p>
            <div className="grid grid-cols-3 gap-2.5">
              <a
                href={externalLinks.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 text-center text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200/80 rounded-lg hover:bg-emerald-100/70 transition-colors whitespace-nowrap"
              >
                WhatsApp
              </a>
              <a
                href={externalLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-3 text-center text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200/80 rounded-lg hover:bg-blue-100/70 transition-colors whitespace-nowrap"
              >
                Facebook
              </a>
              <a
                href={externalLinks.youtube}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void handleCopyPost()}
                className="py-2.5 px-3 text-center text-xs font-semibold text-red-900 bg-red-50 border border-red-200/80 rounded-lg hover:bg-red-100/70 transition-colors whitespace-nowrap"
              >
                YouTube
              </a>
            </div>
          </div>

          {canUseNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Más opciones del dispositivo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
