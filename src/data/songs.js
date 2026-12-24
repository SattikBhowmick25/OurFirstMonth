// Default soundtrack playlist.
// Each song automatically fetches a playable 30-second preview & album artwork
// via the iTunes Search API using `apiQuery`.
// You can also put full-length MP3s in /public/music/ and set `localSrc`
// (or set `preferLocal: true`) as an optional local fallback.
export const songs = [
  {
    id: 'lovers-rock',
    title: 'Lovers Rock',
    artist: 'TV Girl',
    apiQuery: 'Lovers Rock TV Girl',
    art: '',
    src: '/music/lovers-rock.mp3',
    dedication: 'Add your dedication here.',
  },
  {
    id: 'reflections',
    title: 'Reflections',
    artist: 'The Neighbourhood',
    apiQuery: 'Reflections The Neighbourhood',
    art: '',
    src: '/music/reflections.mp3',
    dedication: 'I see my reflection in your eyes.',
  },
];
