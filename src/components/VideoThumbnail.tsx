import { useState } from 'react';
import { Play } from 'lucide-react';
import { getYoutubeThumbnailUrl } from '../types/app';

interface VideoThumbnailProps {
  title: string;
  videoUrl: string;
  onPlay: () => void;
  compact?: boolean;
}

export function VideoThumbnail({ title, videoUrl, onPlay, compact = false }: VideoThumbnailProps) {
  const [imgError, setImgError] = useState(false);
  const thumbUrl = getYoutubeThumbnailUrl(videoUrl);

  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Reproducir vídeo de ${title}`}
      className="group relative w-full aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-200/80 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006B68]"
    >
      {thumbUrl && !imgError ? (
        <img
          src={thumbUrl}
          alt={`Miniatura del vídeo de ${title}`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-[#005E5C] flex flex-col items-center justify-center p-4 text-center">
          <span className="font-display text-sm font-semibold text-white/90">{title}</span>
          <span className="text-xs text-slate-300 mt-1">Vídeo en YouTube</span>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent transition-opacity" />

      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={`${
            compact ? 'w-11 h-11' : 'w-14 h-14'
          } rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105`}
        >
          <Play className={`${compact ? 'w-4 h-4 ml-0.5' : 'w-5 h-5 ml-0.5'} fill-current`} />
        </span>
      </div>

      {!compact && (
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs text-white/95">
          <span className="font-medium truncate">Ver demo en vídeo</span>
          <span className="text-white/75 shrink-0">YouTube</span>
        </div>
      )}
    </button>
  );
}
