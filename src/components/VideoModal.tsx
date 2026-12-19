import { useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { getYoutubeEmbedUrl } from '../types/app';

interface VideoModalProps {
  title: string;
  videoUrl: string;
  onClose: () => void;
}

export function VideoModal({ title, videoUrl, onClose }: VideoModalProps) {
  const embedUrl = getYoutubeEmbedUrl(videoUrl);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!embedUrl) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Vídeo de ${title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800">
          <h3 className="text-base font-semibold text-white truncate">{title}</h3>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <span>Abrir en YouTube</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar reproductor"
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="aspect-video w-full bg-black">
          <iframe
            src={embedUrl}
            title={`Demostración de ${title}`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
