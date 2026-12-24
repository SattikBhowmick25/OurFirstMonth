// Vintage cute crimson red, maroon, and creme theme tokens.
// Legacy token names (ink, deep, violet, accent, lily, ivory, hot, cherry, blush, pink)
// are mapped to this cohesive palette so every component shares one look.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Warm vintage creme surfaces
        ink: '#F8EFE2',
        deep: '#F1E2CE',
        cream: '#FAF2E6',
        linen: '#FFF9F0',
        blush: '#ECD6CE',

        // Crimson red primary accents
        crimson: '#9E1B32',
        cherry: '#B4233C',
        hot: '#A61C34',
        accent: '#C45B6B',
        pink: '#C45B6B',

        // Deep maroon ink & grounding tones
        maroon: '#4E0E1E',
        wine: '#3B0A16',
        ivory: '#4E0E1E',
        muted: '#7B4A55',

        // Subtle vintage border, highlight & brass accents
        violet: '#D9BDB7',
        lily: '#9E1B32',
        gold: '#C49A6C',
        vinyl: '#240B11',
      },
      fontFamily: {
        display: ['"Bagel Fat One"', 'cursive'],
        script: ['Chewy', 'cursive'],
        hand: ['Caveat', 'cursive'],
        body: ['Fredoka', 'sans-serif'],
      },
      boxShadow: {
        vintage: '0 10px 28px -8px rgba(78, 14, 30, 0.22)',
        polaroid: '0 14px 32px -10px rgba(59, 10, 22, 0.28)',
        vinyl: '0 18px 40px -12px rgba(36, 11, 17, 0.55)',
      },
    },
  },
  plugins: [],
};
