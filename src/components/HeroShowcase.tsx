import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ExternalLink, Mail, Play, Share2 } from 'lucide-react';
import { getTesterRequestMailto, getYoutubeThumbnailUrl, type AppCatalogItem } from '../types/app';
import { AppIcon } from './AppIcon';

interface HeroShowcaseProps {
  apps: AppCatalogItem[];
  onPlayVideo: (title: string, url: string) => void;
  onOpenDetail: (appId: string) => void;
  onShare: (app: AppCatalogItem) => void;
}

function shortAppName(name: string): string {
  const beforeColon = name.split(':')[0]?.trim();
  return beforeColon || name;
}

export function HeroShowcase({ apps, onPlayVideo, onOpenDetail, onShare }: HeroShowcaseProps) {
  const [selectedId, setSelectedId] = useState<string>(() => {
    const featured = apps.find((a) => a.destacada);
    return featured?.id || apps[0]?.id || '';
  });
  const [thumbFailedId, setThumbFailedId] = useState<string | null>(null);

  useEffect(() => {
    if (!apps.length) return;
    if (!apps.some((a) => a.id === selectedId)) {
      const featured = apps.find((a) => a.destacada);
      setSelectedId(featured?.id || apps[0].id);
    }
  }, [apps, selectedId]);

  const activeApp = apps.find((a) => a.id === selectedId) || apps[0];
  if (!activeApp) return null;

  const thumbUrl = activeApp.videoYoutube ? getYoutubeThumbnailUrl(activeApp.videoYoutube) : null;
  const showThumb = Boolean(thumbUrl && thumbFailedId !== activeApp.id);
  const isClosedTest = Boolean(activeApp.testingUrl && !activeApp.disponible);
  const primaryHref = isClosedTest
    ? getTesterRequestMailto(activeApp.nombre)
    : activeApp.playStore || '';
  const primaryLabel = isClosedTest ? 'Solicitar acceso' : 'Descargar en Google Play';

  return (
    <div className="rounded-2xl border border-white/15 bg-slate-950/55 backdrop-blur-md p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-300">
          Explora una app sin salir de aquí
        </span>
        <span className="text-xs text-teal-200/90 tabular-nums">
          {String(apps.findIndex((a) => a.id === activeApp.id) + 1).padStart(2, '0')} /{' '}
          {String(apps.length).padStart(2, '0')}
        </span>
      </div>

      {/* App switcher tabs */}
      <div
        role="tablist"
        aria-label="Seleccionar aplicación destacada"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
      >
        {apps.slice(0, 4).map((app) => {
          const isSelected = app.id === activeApp.id;
          return (
            <button
              key={app.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedId(app.id)}
              className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-colors ${
                isSelected
                  ? 'bg-white text-slate-950 border-white'
                  : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <AppIcon src={app.icono} name={app.nombre} size="sm" />
              <span className="text-xs font-semibold truncate">{shortAppName(app.nombre)}</span>
            </button>
          );
        })}
      </div>

      {/* Animated preview card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeApp.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-4"
        >
          {activeApp.videoYoutube ? (
            <button
              type="button"
              onClick={() => onPlayVideo(activeApp.nombre, activeApp.videoYoutube)}
              aria-label={`Ver demo en vídeo de ${activeApp.nombre}`}
              className="group relative block w-full aspect-video rounded-xl overflow-hidden bg-slate-900 border border-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {showThumb && thumbUrl ? (
                <img
                  src={thumbUrl}
                  alt={`Vista previa del vídeo de ${activeApp.nombre}`}
                  referrerPolicy="no-referrer"
                  onError={() => setThumbFailedId(activeApp.id)}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 to-[#005E5C] flex items-center justify-center p-4">
                  <span className="font-display text-base font-semibold text-white">
                    {activeApp.nombre}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                  <Play className="w-5 h-5 ml-0.5 fill-current" aria-hidden="true" />
                </span>
              </div>
              <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-xs text-white/95">
                <span className="font-medium truncate">Reproducir demo de {shortAppName(activeApp.nombre)}</span>
                <span className="text-white/75 shrink-0">YouTube</span>
              </div>
            </button>
          ) : null}

          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-teal-200/90 font-medium">
                {activeApp.categoria}
                <span aria-hidden="true" className="mx-1.5 text-white/40">
                  ·
                </span>
                <span className={activeApp.disponible ? 'text-emerald-300' : 'text-amber-200'}>
                  {activeApp.disponible ? 'En Google Play' : 'Prueba cerrada'}
                </span>
              </p>
              <h2 className="font-display text-lg font-bold text-white mt-0.5 truncate">
                {activeApp.nombre}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                {activeApp.descripcion}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
            {primaryHref && (
              <a
                href={primaryHref}
                {...(!isClosedTest ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                {isClosedTest ? (
                  <>
                    <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{primaryLabel}</span>
                  </>
                ) : (
                  <>
                    <span>{primaryLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </>
                )}
              </a>
            )}
            <button
              type="button"
              onClick={() => onOpenDetail(activeApp.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-white/10 border border-white/15 rounded-lg hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Ver ficha</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onShare(activeApp)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-white/10 border border-white/15 rounded-lg hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Compartir app</span>
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
