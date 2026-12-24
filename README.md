# A Month of Us.

Setup: `npm install` then `npm run dev`. Build: `npm run build`.

- **Timeline**: edit `src/data/timeline.js` (add an object; it sorts itself by date + time). Chapter 16 unlocks on 25 Dec 2026.
- **Songs (API playback)**: default tracks in `src/data/songs.js` automatically fetch 30-second audio previews and album artwork from the free **iTunes Search API** via `src/services/musicApi.js` (no API key required). You can also search and add more songs right on the Soundtrack page.
- **Songs (local MP3 fallback/override)**: optionally drop full-length MP3s into `public/music/` and set `preferLocal: true` on a track in `src/data/songs.js`.
- **Photos (Timeline)**: drop files into `public/photos/` and set `image: '/photos/name.jpg'` in `src/data/timeline.js`.
- **Deploy (Vercel)**: push to GitHub, import the repo in Vercel (framework: Vite), add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` if you use Supabase (and optionally `VITE_MUSIC_API_URL` if using a custom music API endpoint). `vercel.json` already blocks search indexing.
