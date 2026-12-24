import { useState } from 'react';
import {
  Disc3,
  ExternalLink,
  Loader2,
  Pause,
  Play,
  Plus,
  Search,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import VinylRecord from '../components/VinylRecord.jsx';
import { formatTime, useMusic } from '../context/MusicContext.jsx';
import { searchTracks } from '../services/musicApi.js';

export default function Soundtrack() {
  const m = useMusic();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const progress = m.dur > 0 ? Math.min(100, (m.t / m.dur) * 100) : 0;

  const handleSearch = async (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    setSearching(true);
    setSearchError('');
    try {
      const tracks = await searchTracks(trimmed, 6);
      setResults(tracks);
      if (tracks.length === 0) {
        setSearchError('No songs found. Try a different title or artist.');
      }
    } catch {
      setSearchError('Could not reach the music API right now.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <PageTransition>
      <div className="text-center">
        <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-crimson bg-crimson/10 border border-crimson/20 px-3 py-1 rounded-full mb-3">
          <Disc3 size={13} className={m.playing ? 'animate-spin' : ''} />
          Vintage Vinyl Player
        </p>
        <h1 className="font-display text-5xl md:text-7xl text-maroon">
          Our Soundtrack
        </h1>
        <p className="font-hand text-2xl text-crimson mt-2">
          songs that remind me of you
        </p>
      </div>

      {/* Featured vintage turntable hero card */}
      <section className="mt-10 paper rounded-3xl border-2 border-violet shadow-polaroid p-6 sm:p-8 md:p-10 relative overflow-hidden">
        <span className="tape -top-3 left-1/2 -ml-11" aria-hidden="true" />

        <div className="grid md:grid-cols-[auto_1fr] gap-8 items-center">
          {/* Spinning vinyl record with animated tonearm */}
          <div className="flex justify-center md:pr-6">
            <VinylRecord
              art={m.song.art}
              title={m.song.title}
              playing={m.playing}
              size="lg"
              showTonearm
            />
          </div>

          {/* Now Playing info & controls */}
          <div className="text-center md:text-left min-w-0">
            <span className="inline-block text-xs font-medium uppercase tracking-widest text-muted bg-deep px-3 py-1 rounded-full border border-violet/80">
              {m.loading
                ? 'Loading preview…'
                : m.playing
                  ? 'Now Spinning'
                  : 'Paused'}
            </span>

            <h2 className="font-display text-3xl sm:text-4xl text-maroon mt-3 leading-tight">
              {m.song.title}
            </h2>

            <p className="text-base text-muted mt-1">
              {m.song.artist || m.song.resolvedArtist || 'Unknown Artist'}
              {m.song.album ? ` · ${m.song.album}` : ''}
            </p>

            {m.song.dedication && (
              <p className="font-hand text-2xl text-crimson mt-3">
                “{m.song.dedication}”
              </p>
            )}

            {m.error && (
              <p className="mt-3 text-sm text-crimson bg-crimson/10 border border-crimson/20 rounded-xl px-3 py-2 inline-block">
                {m.error}
              </p>
            )}

            {/* Progress bar */}
            <div className="mt-6 flex items-center gap-3">
              <span className="text-xs text-muted tabular-nums w-9 text-right">
                {formatTime(m.t)}
              </span>
              <input
                aria-label="Track progress"
                type="range"
                min="0"
                max={m.dur || 0}
                step="0.1"
                value={m.t}
                onChange={(e) => m.seek(Number(e.target.value))}
                style={{ '--range-progress': `${progress}%` }}
                className="vintage-range flex-1"
              />
              <span className="text-xs text-muted tabular-nums w-9">
                {formatTime(m.dur)}
              </span>
            </div>

            {/* Turntable transport controls */}
            <div className="mt-5 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button
                type="button"
                aria-label="Previous song"
                onClick={m.prev}
                className="p-3 rounded-full bg-deep border border-violet text-maroon hover:text-crimson hover:border-crimson transition"
              >
                <SkipBack size={20} />
              </button>

              <button
                type="button"
                aria-label={m.playing ? 'Pause' : 'Play'}
                onClick={m.toggle}
                className="px-6 py-3 rounded-full bg-crimson text-linen font-medium shadow-vintage hover:bg-cherry hover:scale-105 active:scale-95 transition flex items-center gap-2"
              >
                {m.loading ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : m.playing ? (
                  <Pause size={20} fill="currentColor" />
                ) : (
                  <Play size={20} fill="currentColor" />
                )}
                <span>{m.playing ? 'Pause' : 'Spin Record'}</span>
              </button>

              <button
                type="button"
                aria-label="Next song"
                onClick={m.next}
                className="p-3 rounded-full bg-deep border border-violet text-maroon hover:text-crimson hover:border-crimson transition"
              >
                <SkipForward size={20} />
              </button>

              {m.song.trackViewUrl && (
                <a
                  href={m.song.trackViewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-maroon/80 hover:text-crimson underline underline-offset-4 ml-1"
                >
                  Full song
                  <ExternalLink size={14} />
                </a>
              )}
            </div>

            <p className="mt-4 text-xs text-muted">
              30-second song previews &amp; artwork streamed live via the iTunes
              Search API.
            </p>
          </div>
        </div>
      </section>

      {/* Playlist cards */}
      <ul className="mt-10 grid gap-4">
        {m.songs.map((song, index) => {
          const isCurrent = m.i === index;
          const isSpinning = isCurrent && m.playing;
          const isLoadingThis = isCurrent && m.loading;
          const custom = m.isCustomSong(song.id);

          return (
            <li
              key={song.id}
              className={`flex gap-4 sm:gap-5 items-center p-4 sm:p-5 rounded-2xl border transition shadow-sm ${
                isCurrent
                  ? 'bg-linen border-crimson shadow-vintage'
                  : 'bg-linen/80 border-violet hover:border-crimson/50'
              }`}
            >
              <VinylRecord
                art={song.art}
                title={song.title}
                playing={isSpinning}
                size="md"
              />

              <div className="flex-1 min-w-0">
                <h3 className="font-display text-xl sm:text-2xl text-maroon truncate">
                  {song.title}
                </h3>
                <p className="text-sm text-muted truncate">
                  {song.artist || song.resolvedArtist || 'Unknown Artist'}
                </p>
                {song.dedication && (
                  <p className="font-hand text-xl text-crimson mt-0.5 truncate">
                    {song.dedication}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {custom && (
                  <button
                    type="button"
                    aria-label={`Remove ${song.title}`}
                    onClick={() => m.removeSong(song.id)}
                    className="p-2 rounded-full text-muted hover:text-crimson hover:bg-crimson/10 transition"
                  >
                    <Trash2 size={16} />
                  </button>
                )}

                <button
                  type="button"
                  aria-label={
                    isSpinning ? `Pause ${song.title}` : `Play ${song.title}`
                  }
                  onClick={() => (isCurrent ? m.toggle() : m.playIndex(index))}
                  className={`p-3 rounded-full shadow-sm transition ${
                    isCurrent
                      ? 'bg-crimson text-linen hover:bg-cherry'
                      : 'bg-deep text-maroon border border-violet hover:bg-crimson hover:text-linen hover:border-crimson'
                  }`}
                >
                  {isLoadingThis ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : isSpinning ? (
                    <Pause size={18} fill="currentColor" />
                  ) : (
                    <Play size={18} fill="currentColor" className="translate-x-px" />
                  )}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Live API search to add more songs */}
      <section className="mt-12 bg-linen/90 border border-dashed border-crimson/35 rounded-3xl p-5 sm:p-6 shadow-sm">
        <h2 className="font-script text-3xl text-maroon text-center sm:text-left">
          Add a song via API
        </h2>
        <p className="text-sm text-muted mt-1 text-center sm:text-left">
          Search any song to fetch its cover art &amp; preview and add it to our
          record shelf.
        </p>

        <form onSubmit={handleSearch} className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search song or artist (e.g. Apocalypse Cigarettes After Sex)"
              className="w-full pl-10 pr-4 py-2.5 rounded-full bg-cream border border-violet text-maroon placeholder:text-muted/70 focus:border-crimson focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="px-6 py-2.5 rounded-full bg-maroon text-linen font-medium hover:bg-crimson transition disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {searching ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Search size={16} />
            )}
            Search
          </button>
        </form>

        {searchError && (
          <p className="mt-3 text-sm text-crimson">{searchError}</p>
        )}

        {results.length > 0 && (
          <ul className="mt-5 grid sm:grid-cols-2 gap-3">
            {results.map((track) => (
              <li
                key={track.apiTrackId}
                className="flex items-center gap-3 p-3 rounded-2xl bg-cream border border-violet/80"
              >
                <img
                  src={track.art}
                  alt={track.title}
                  className="w-12 h-12 rounded-lg object-cover border border-violet shrink-0"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-maroon truncate text-sm">
                    {track.title}
                  </p>
                  <p className="text-xs text-muted truncate">{track.artist}</p>
                </div>
                <button
                  type="button"
                  onClick={() => m.addSong(track)}
                  className="px-3 py-1.5 rounded-full bg-crimson text-linen text-xs font-medium hover:bg-cherry transition flex items-center gap-1 shrink-0"
                >
                  <Plus size={14} />
                  Add
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </PageTransition>
  );
}
