import { Link } from 'react-router-dom';
import {
  Loader2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatTime, useMusic } from '../context/MusicContext.jsx';
import VinylRecord from './VinylRecord.jsx';

export default function MusicPlayer() {
  const m = useMusic();
  const progress = m.dur > 0 ? Math.min(100, (m.t / m.dur) * 100) : 0;
  const volProgress = m.muted ? 0 : Math.round(m.vol * 100);
  const iconButton =
    'p-2 rounded-full text-maroon/80 hover:text-crimson hover:bg-crimson/10 transition';

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-cream/95 backdrop-blur-md border-t-2 border-dashed border-t-crimson/40 shadow-vintage px-3 sm:px-5 py-2.5">
      <div className="max-w-6xl mx-auto flex items-center gap-3 text-sm">
        {/* Mini rotating vinyl record & track title */}
        <Link
          to="/soundtrack"
          className="flex items-center gap-3 min-w-0 flex-1 group"
          title="Open Our Soundtrack"
        >
          <VinylRecord
            art={m.song.art}
            title={m.song.title}
            playing={m.playing}
            size="sm"
          />
          <div className="min-w-0">
            <div className="truncate font-display text-base text-maroon group-hover:text-crimson transition">
              {m.song.title}
            </div>
            <div className="truncate text-xs text-muted">
              {m.error ? (
                <span className="text-crimson">{m.error}</span>
              ) : m.loading ? (
                'Fetching preview…'
              ) : (
                m.song.artist || 'Unknown Artist'
              )}
            </div>
          </div>
        </Link>

        {/* Playback buttons */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            className={iconButton}
            aria-label="Previous song"
            onClick={m.prev}
          >
            <SkipBack size={18} />
          </button>

          <button
            type="button"
            className="p-3 rounded-full bg-crimson text-linen shadow-md hover:bg-cherry hover:scale-105 active:scale-95 transition"
            aria-label={m.playing ? 'Pause' : 'Play'}
            onClick={m.toggle}
          >
            {m.loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : m.playing ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" className="translate-x-px" />
            )}
          </button>

          <button
            type="button"
            className={iconButton}
            aria-label="Next song"
            onClick={m.next}
          >
            <SkipForward size={18} />
          </button>
        </div>

        {/* Progress scrubber */}
        <div className="hidden sm:flex items-center gap-2 flex-1 max-w-xs">
          <span className="text-xs text-muted tabular-nums w-8 text-right">
            {formatTime(m.t)}
          </span>
          <input
            aria-label="Playback progress"
            type="range"
            min="0"
            max={m.dur || 0}
            step="0.1"
            value={m.t}
            onChange={(e) => m.seek(Number(e.target.value))}
            style={{ '--range-progress': `${progress}%` }}
            className="vintage-range flex-1"
          />
          <span className="text-xs text-muted tabular-nums w-8">
            {formatTime(m.dur)}
          </span>
        </div>

        {/* Volume controls */}
        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            className={iconButton}
            aria-label={m.muted ? 'Unmute' : 'Mute'}
            onClick={() => m.setMuted(!m.muted)}
          >
            {m.muted || m.vol === 0 ? (
              <VolumeX size={18} />
            ) : (
              <Volume2 size={18} />
            )}
          </button>
          <input
            aria-label="Volume"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={m.muted ? 0 : m.vol}
            onChange={(e) => {
              const nextVol = Number(e.target.value);
              if (m.muted && nextVol > 0) m.setMuted(false);
              m.setVol(nextVol);
            }}
            style={{ '--range-progress': `${volProgress}%` }}
            className="vintage-range hidden md:block w-20"
          />
        </div>
      </div>
    </div>
  );
}
