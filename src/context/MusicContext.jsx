import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { songs as defaultSongs } from '../data/songs.js';
import { resolveSongFromApi } from '../services/musicApi.js';

const MusicContext = createContext(null);
const CUSTOM_SONGS_KEY = 'mou-custom-songs-v1';

export const useMusic = () => useContext(MusicContext);

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function loadCustomSongs() {
  try {
    const raw = localStorage.getItem(CUSTOM_SONGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const requestIdRef = useRef(0);

  const [customSongs, setCustomSongs] = useState(loadCustomSongs);
  const [resolvedMap, setResolvedMap] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [muted, setMuted] = useState(false);

  const songs = useMemo(() => {
    const combined = [...defaultSongs, ...customSongs];
    return combined.map((song) => {
      const apiMeta = resolvedMap[song.id];
      if (!apiMeta) return song;
      return {
        ...song,
        art: song.art || apiMeta.art || '',
        album: apiMeta.album || song.album || '',
        previewUrl: apiMeta.previewUrl || song.previewUrl || '',
        trackViewUrl: apiMeta.trackViewUrl || song.trackViewUrl || '',
        resolvedArtist: apiMeta.artist || song.artist || '',
      };
    });
  }, [customSongs, resolvedMap]);

  const safeIndex =
    songs.length > 0 ? Math.min(currentIndex, songs.length - 1) : 0;
  const currentSong = songs[safeIndex] || defaultSongs[0];

  // Keep audio element volume & mute state in sync.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = volume;
    el.muted = muted;
  }, [volume, muted]);

  // Pre-resolve API artwork and preview URLs so vinyl art appears quickly
  // and track 0 is ready immediately when the user clicks to enter.
  useEffect(() => {
    let active = true;

    async function warmPlaylist() {
      for (const song of [...defaultSongs, ...customSongs]) {
        if (!active || resolvedMap[song.id]?.previewUrl || song.previewUrl) {
          continue;
        }
        try {
          const resolved = await resolveSongFromApi(song);
          if (active && resolved) {
            setResolvedMap((prev) => ({ ...prev, [song.id]: resolved }));
          }
        } catch {
          // Individual track lookup failures are handled when the user hits play.
        }
      }
    }

    warmPlaylist();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customSongs]);

  const resolveStreamUrl = useCallback(
    async (song) => {
      if (song.preferLocal && song.src) {
        return { url: song.src, source: 'local' };
      }

      if (song.previewUrl) {
        return { url: song.previewUrl, source: 'api' };
      }

      const cached = resolvedMap[song.id];
      if (cached?.previewUrl) {
        return { url: cached.previewUrl, source: 'api' };
      }

      const fetched = await resolveSongFromApi(song);
      if (fetched?.previewUrl) {
        setResolvedMap((prev) => ({ ...prev, [song.id]: fetched }));
        return { url: fetched.previewUrl, source: 'api' };
      }

      if (song.src) {
        return { url: song.src, source: 'local' };
      }

      return null;
    },
    [resolvedMap]
  );

  const playStream = useCallback(async (el, url) => {
    if (!el || !url) return false;
    if (el.getAttribute('data-stream-url') !== url) {
      el.src = url;
      el.setAttribute('data-stream-url', url);
      el.load();
    }
    try {
      await el.play();
      setPlaying(true);
      setError('');
      return true;
    } catch (err) {
      setPlaying(false);
      if (err?.name === 'NotAllowedError') {
        setError('Tap play to start the music.');
      } else {
        setError('Could not play this track right now.');
      }
      return false;
    }
  }, []);

  const playIndex = useCallback(
    async (targetIndex) => {
      const el = audioRef.current;
      if (!el || songs.length === 0) return;

      const nextIndex = (targetIndex + songs.length) % songs.length;
      const targetSong = songs[nextIndex];
      const reqId = ++requestIdRef.current;

      setCurrentIndex(nextIndex);
      setCurrentTime(0);
      setDuration(0);
      setError('');

      // Fast path: if the API preview URL is already cached, play immediately
      // inside the click event so browsers allow autoplay smoothly.
      const instantUrl =
        targetSong.preferLocal && targetSong.src
          ? targetSong.src
          : targetSong.previewUrl || resolvedMap[targetSong.id]?.previewUrl;

      if (instantUrl) {
        setLoading(false);
        await playStream(el, instantUrl);
        return;
      }

      setLoading(true);
      try {
        const stream = await resolveStreamUrl(targetSong);
        if (reqId !== requestIdRef.current) return;

        if (!stream?.url) {
          setPlaying(false);
          setError(`No preview found for "${targetSong.title}".`);
          return;
        }
        await playStream(el, stream.url);
      } catch {
        if (reqId !== requestIdRef.current) return;
        setPlaying(false);
        setError('Could not reach the music API.');
      } finally {
        if (reqId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [playStream, resolveStreamUrl, resolvedMap, songs]
  );

  const toggle = useCallback(async () => {
    const el = audioRef.current;
    if (!el) return;

    if (!el.paused) {
      el.pause();
      setPlaying(false);
      return;
    }

    if (el.getAttribute('data-stream-url')) {
      try {
        await el.play();
        setPlaying(true);
        setError('');
        return;
      } catch {
        // Fall through to re-resolve if the previous stream failed.
      }
    }

    await playIndex(safeIndex);
  }, [playIndex, safeIndex]);

  const seek = useCallback((value) => {
    const el = audioRef.current;
    if (!el || !Number.isFinite(value)) return;
    el.currentTime = value;
    setCurrentTime(value);
  }, []);

  const addSong = useCallback(
    (track) => {
      const id = `api-${track.apiTrackId || Date.now()}`;
      const exists = [...defaultSongs, ...customSongs].some(
        (song) => song.id === id
      );
      if (exists) {
        const existingIndex = [...defaultSongs, ...customSongs].findIndex(
          (song) => song.id === id
        );
        if (existingIndex >= 0) {
          playIndex(existingIndex);
        }
        return;
      }

      const newSong = {
        id,
        title: track.title,
        artist: track.artist,
        album: track.album || '',
        art: track.art || '',
        previewUrl: track.previewUrl,
        trackViewUrl: track.trackViewUrl || '',
        apiQuery: `${track.title} ${track.artist}`,
        dedication: 'Added to our soundtrack.',
      };

      const nextCustom = [...customSongs, newSong];
      setCustomSongs(nextCustom);
      try {
        localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(nextCustom));
      } catch {
        // Ignore storage errors.
      }
    },
    [customSongs, playIndex]
  );

  const removeSong = useCallback(
    (id) => {
      const nextCustom = customSongs.filter((song) => song.id !== id);
      setCustomSongs(nextCustom);
      try {
        localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(nextCustom));
      } catch {
        // Ignore storage errors.
      }
    },
    [customSongs]
  );

  const isCustomSong = useCallback(
    (id) => customSongs.some((song) => song.id === id),
    [customSongs]
  );

  const value = {
    songs,
    song: currentSong,
    i: safeIndex,
    playing,
    loading,
    error,
    t: currentTime,
    dur: duration,
    vol: volume,
    muted,
    setVol: setVolume,
    setMuted,
    playIndex,
    toggle,
    seek,
    next: () => playIndex(safeIndex + 1),
    prev: () => playIndex(safeIndex - 1),
    addSong,
    removeSong,
    isCustomSong,
    formatTime,
  };

  return (
    <MusicContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onWaiting={() => setLoading(true)}
        onPlaying={() => {
          setLoading(false);
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onError={() => {
          setLoading(false);
          setPlaying(false);
          setError('Audio stream failed to load. Try the next track.');
        }}
        onEnded={() => playIndex(safeIndex + 1)}
      />
    </MusicContext.Provider>
  );
}
