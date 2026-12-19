import { useEffect } from 'react';
import { ExternalLink, Mail, Play, Share2, ShieldCheck, X } from 'lucide-react';
import { getTesterRequestMailto, type AppCatalogItem } from '../types/app';
import { AppIcon } from './AppIcon';
import { VideoThumbnail } from './VideoThumbnail';

interface AppDetailModalProps {
  app: AppCatalogItem;
  onClose: () => void;
  onPlayVideo: (title: string, url: string) => void;
  onShare: (app: AppCatalogItem) => void;
  disableEscape?: boolean;
}

export function AppDetailModal({
  app,
  onClose,
  onPlayVideo,
  onShare,
  disableEscape = false,
}: AppDetailModalProps) {
  useEffect(() => {
    if (disableEscape) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, disableEscape]);

  const isClosedTest = Boolean(app.testingUrl && !app.disponible);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Ficha de ${app.nombre}`}
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="text-xs text-slate-500 truncate">
            <span>{app.categoria}</span>
            <span aria-hidden="true" className="mx-2">
              ·
            </span>
            <span
              className={
                app.disponible ? 'text-emerald-700 font-semibold' : 'text-amber-800 font-medium'
              }
            >
              {app.estado}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onShare(app)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Compartir app</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ficha de aplicación"
              className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-start gap-4">
            <AppIcon src={app.icono} name={app.nombre} size="lg" />
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight text-balance">
                {app.nombre}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                {app.descripcion}
              </p>
            </div>
          </div>

          {app.videoYoutube && (
            <VideoThumbnail
              title={app.nombre}
              videoUrl={app.videoYoutube}
              onPlay={() => onPlayVideo(app.nombre, app.videoYoutube)}
            />
          )}

          {isClosedTest && (
            <div className="text-xs text-amber-950 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 leading-relaxed space-y-1.5">
              <p>
                <strong>Prueba cerrada en Google Play:</strong> antes de poder descargarla, debemos
                añadir tu correo Gmail a la lista de testers (si entras sin autorización, Google Play
                muestra «App no disponible»).
              </p>
              <p className="text-amber-900">
                ¿Ya te hemos confirmado el alta?{' '}
                <a
                  href={app.testingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline underline-offset-2 hover:text-slate-950"
                >
                  Abrir invitación de tester
                </a>
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
            {isClosedTest ? (
              <a
                href={getTesterRequestMailto(app.nombre)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Solicitar acceso de tester</span>
              </a>
            ) : (
              app.playStore && (
                <a
                  href={app.playStore}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#006B68] rounded-lg hover:bg-[#005E5C] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Descargar en Google Play</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )
            )}

            {app.videoYoutube && (
              <button
                type="button"
                onClick={() => onPlayVideo(app.nombre, app.videoYoutube)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-700 bg-red-50 border border-red-200/70 rounded-lg hover:bg-red-100/70 transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Ver vídeo</span>
              </button>
            )}

            {app.privacidad && (
              <a
                href={app.privacidad}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200/80 transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>Privacidad</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
