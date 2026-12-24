// Free, keyless music API service powered by the iTunes Search API.
// Returns playable 30-second AAC/M4A previews, album artwork, and store links.
// You can optionally set VITE_MUSIC_API_URL to point at your own backend proxy.

const ITUNES_ENDPOINT =
  import.meta.env.VITE_MUSIC_API_URL || 'https://itunes.apple.com/search';

const CACHE_PREFIX = 'mou-music-api-v1:';
const memoryCache = new Map();

function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function upgradeArtwork(url) {
  if (!isSafeHttpUrl(url)) return '';
  return url.replace(/\d+x\d+bb\.(jpg|png)$/i, '600x600bb.$1');
}

function readCache(key) {
  if (memoryCache.has(key)) {
    return memoryCache.get(key);
  }
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    memoryCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

function writeCache(key, value) {
  memoryCache.set(key, value);
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors; in-memory cache still works.
  }
}

function normalizeTrack(item) {
  if (!item || !isSafeHttpUrl(item.previewUrl)) return null;
  return {
    apiTrackId: item.trackId,
    title: item.trackName || 'Unknown Track',
    artist: item.artistName || 'Unknown Artist',
    album: item.collectionName || '',
    art: upgradeArtwork(item.artworkUrl100 || item.artworkUrl60),
    previewUrl: item.previewUrl,
    trackViewUrl: isSafeHttpUrl(item.trackViewUrl) ? item.trackViewUrl : '',
    durationSec: item.trackTimeMillis
      ? Math.round(item.trackTimeMillis / 1000)
      : 30,
  };
}

// JSONP fallback for environments where direct browser fetch hits CORS limits.
function fetchViaJsonp(url, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const callbackName =
      '__mouItunesCb_' + Math.random().toString(36).slice(2, 10);
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      try {
        delete window[callbackName];
      } catch {
        window[callbackName] = undefined;
      }
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('Music API request timed out.'));
    }, timeoutMs);

    window[callbackName] = (payload) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(payload);
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      reject(new Error('Could not reach the music API.'));
    };

    const separator = url.includes('?') ? '&' : '?';
    script.src = `${url}${separator}callback=${encodeURIComponent(callbackName)}`;
    script.async = true;
    document.body.appendChild(script);
  });
}

async function requestItunes(query, limit = 6) {
  const params = new URLSearchParams({
    term: query.trim(),
    media: 'music',
    entity: 'song',
    limit: String(limit),
  });
  const url = `${ITUNES_ENDPOINT}?${params.toString()}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }
    return await response.json();
  } catch {
    return fetchViaJsonp(url);
  }
}

export async function searchTracks(query, limit = 6) {
  const cleaned = query.trim();
  if (!cleaned) return [];

  const cacheKey = `${limit}:${cleaned.toLowerCase()}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const data = await requestItunes(cleaned, limit);
  const results = Array.isArray(data?.results)
    ? data.results.map(normalizeTrack).filter(Boolean)
    : [];

  writeCache(cacheKey, results);
  return results;
}

function scoreMatch(track, song) {
  let score = 0;
  const targetTitle = (song.title || '').toLowerCase();
  const targetArtist = (song.artist || '').toLowerCase();
  const foundTitle = track.title.toLowerCase();
  const foundArtist = track.artist.toLowerCase();

  if (targetTitle && foundTitle === targetTitle) score += 6;
  else if (
    targetTitle &&
    (foundTitle.includes(targetTitle) || targetTitle.includes(foundTitle))
  ) {
    score += 3;
  }

  if (targetArtist && foundArtist === targetArtist) score += 6;
  else if (
    targetArtist &&
    (foundArtist.includes(targetArtist) || targetArtist.includes(foundArtist))
  ) {
    score += 3;
  }

  return score;
}

export async function resolveSongFromApi(song) {
  if (!song) return null;

  // If the song already carries a direct stream URL from a prior API search, reuse it.
  if (isSafeHttpUrl(song.previewUrl)) {
    return {
      previewUrl: song.previewUrl,
      art: song.art || '',
      album: song.album || '',
      trackViewUrl: song.trackViewUrl || '',
      artist: song.artist || '',
      title: song.title || '',
    };
  }

  const query = song.apiQuery || `${song.title} ${song.artist}`.trim();
  if (!query) return null;

  const candidates = await searchTracks(query, 5);
  if (candidates.length === 0) return null;

  const best = [...candidates].sort(
    (a, b) => scoreMatch(b, song) - scoreMatch(a, song)
  )[0];

  return best;
}
