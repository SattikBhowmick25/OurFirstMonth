import { motion } from 'framer-motion';
import { Clock, Heart } from 'lucide-react';
import LilyPhoto, { firstPageFlowers } from '../components/LilyPhoto.jsx';
import PageTransition from '../components/PageTransition.jsx';
import useNow from '../hooks/useNow.js';
import {
  START_DATE,
  formatLiveClock,
  getNextMilestone,
  splitDuration,
} from '../utils/dates.js';

const INTRO_LINES = [
  'I LOVE YOU ALWAYS, FOREVER AND BEYOND <3',
];

function TimeTiles({ duration, variant = 'creme' }) {
  const units = [
    ['days', duration.days],
    ['hours', duration.hours],
    ['minutes', duration.minutes],
    ['seconds', duration.seconds],
  ];

  const tileClass =
    variant === 'crimson'
      ? 'bg-crimson border-2 border-cream/40 border-t-4 border-t-cream rounded-2xl px-4 py-2.5 shadow-vintage text-center min-w-[74px]'
      : 'bg-linen border-2 border-crimson/25 border-t-4 border-t-crimson rounded-2xl px-4 py-2.5 shadow-vintage text-center min-w-[74px] outline-1 outline-dashed outline-crimson/20 -outline-offset-4';

  const valueClass =
    variant === 'crimson'
      ? 'font-display text-3xl text-linen tabular-nums'
      : 'font-display text-3xl text-crimson tabular-nums';

  const labelClass =
    variant === 'crimson'
      ? 'text-xs text-cream/85 uppercase tracking-wide font-medium'
      : 'text-xs text-maroon/75 uppercase tracking-wide font-medium';

  return (
    <div className="flex flex-wrap gap-3 sm:gap-4 justify-center">
      {units.map(([label, value]) => (
        <div key={label} className={tileClass}>
          <div className={valueClass}>{String(value).padStart(2, '0')}</div>
          <div className={labelClass}>{label}</div>
        </div>
      ))}
    </div>
  );
}

export function Counter() {
  const now = useNow();
  const elapsed = splitDuration(now - START_DATE.getTime());
  const nextMilestone = getNextMilestone(now);
  const countdown = splitDuration(nextMilestone.date.getTime() - now);

  return (
    <div className="space-y-8">
      {/* Elapsed time together */}
      <div>
        <span className="inline-block crimson-ribbon rounded-full px-5 py-1.5 text-xs sm:text-sm tracking-wide mb-4">
          together since 25 November 2026 · 8:14 AM IST
        </span>
        <TimeTiles duration={elapsed} variant="creme" />
      </div>

      {/* Live countdown to next monthly / yearly milestone */}
      <div className="pt-6 stitched-divider max-w-xl mx-auto">
        <span className="postage-stamp inline-flex items-center gap-1.5 px-4 py-1 text-[11px] uppercase tracking-[0.18em] text-crimson font-medium mb-2">
          <Heart size={12} fill="currentColor" />
          Countdown to {nextMilestone.label}
        </span>
        <p className="text-xs text-muted mb-3">
          {nextMilestone.formattedDate} · 8:14 AM IST
        </p>
        <TimeTiles duration={countdown} variant="crimson" />
      </div>

      {/* Subtle live clock indicator */}
      <p className="inline-flex items-center justify-center gap-1.5 text-[11px] text-muted tabular-nums tracking-wide bg-cream/80 border border-crimson/20 rounded-full px-3.5 py-1">
        <Clock size={12} className="text-crimson" />
        Live · {formatLiveClock(now)}
      </p>
    </div>
  );
}

export function Particles() {
  return Array.from({ length: 16 }, (_, index) => (
    <span
      key={index}
      aria-hidden="true"
      className="particle"
      style={{
        left: `${(index * 53) % 100}%`,
        animationDuration: `${14 + ((index * 7) % 16)}s`,
        animationDelay: `-${(index * 5) % 14}s`,
      }}
    />
  ));
}

function CalendarMonth({ y, m, name, mark, delay, label }) {
  const firstDay = new Date(y, m, 1).getDay();
  const totalDays = new Date(y, m + 1, 0).getDate();
  const cells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: totalDays }, (_, idx) => idx + 1),
  ];

  return (
    <div>
      <h3 className="font-display text-3xl text-maroon text-center">{name}</h3>

      <div className="grid grid-cols-7 text-center text-sm mt-2">
        {'SMTWTFS'.split('').map((day, idx) => (
          <span key={idx} className="text-accent font-medium py-1">
            {day}
          </span>
        ))}

        {cells.map((day, idx) => (
          <span key={idx} className="relative py-1.5">
            {day === mark && (
              <motion.span
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1.25, rotate: 0 }}
                transition={{
                  delay,
                  type: 'spring',
                  stiffness: 200,
                  damping: 9,
                }}
                className="absolute inset-0 grid place-items-center text-crimson"
              >
                <Heart fill="currentColor" size={34} />
              </motion.span>
            )}
            <span
              className={`relative ${
                day === mark ? 'text-linen font-semibold' : 'text-maroon/85'
              }`}
            >
              {day}
            </span>
          </span>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: delay + 0.6 }}
        className="font-hand text-2xl text-center mt-3 text-crimson"
      >
        {label}
      </motion.p>
    </div>
  );
}

export function Intro({ onEnter }) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-blush via-cream to-deep px-4 py-8">
      <Particles />

      <button
        type="button"
        onClick={onEnter}
        className="absolute top-3 right-4 text-sm text-crimson hover:text-maroon underline font-medium z-20"
      >
        skip
      </button>

      <div className="max-w-4xl mx-auto text-center relative z-10 pt-2">
        {/* Compact flower polaroid pair on small screens */}
        <div className="flex justify-center gap-4 mb-5 lg:hidden">
          {firstPageFlowers.slice(0, 2).map((flower) => (
            <figure
              key={flower.src}
              className={`relative w-28 sm:w-32 polaroid-frame p-1.5 pb-6 ${flower.tilt}`}
            >
              <span
                aria-hidden="true"
                className={`${flower.tape} -top-2.5 left-1/2 -ml-11 scale-[0.55]`}
              />
              <div className="aspect-[4/5] overflow-hidden bg-blush/60 border border-crimson/15">
                <LilyPhoto
                  src={flower.src}
                  alt={flower.alt}
                  eager
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="absolute bottom-1 inset-x-0 text-center font-hand text-base text-maroon">
                {flower.caption}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="relative max-w-3xl mx-auto">
          {/* Desktop flanking flower polaroids */}
          <figure className="hidden lg:block absolute -left-24 top-10 w-36 polaroid-frame p-2 pb-7 -rotate-6 z-20">
            <span
              aria-hidden="true"
              className="tape -top-3 left-1/2 -ml-11 scale-75"
            />
            <span className="photo-corner photo-corner-tl" aria-hidden="true" />
            <span className="photo-corner photo-corner-tr" aria-hidden="true" />
            <div className="aspect-[4/5] overflow-hidden bg-blush/60 border border-crimson/15">
              <LilyPhoto
                src={firstPageFlowers[0].src}
                alt={firstPageFlowers[0].alt}
                eager
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="absolute bottom-1.5 inset-x-0 text-center font-hand text-lg text-maroon">
              Her favourite flower
            </figcaption>
          </figure>

          <figure className="hidden lg:block absolute -right-24 bottom-8 w-36 polaroid-frame p-2 pb-7 rotate-6 z-20">
            <span
              aria-hidden="true"
              className="tape-creme -top-3 left-1/2 -ml-11 scale-75"
            />
            <span className="photo-corner photo-corner-tl" aria-hidden="true" />
            <span className="photo-corner photo-corner-tr" aria-hidden="true" />
            <div className="aspect-[4/5] overflow-hidden bg-blush/60 border border-crimson/15">
              <LilyPhoto
                src={firstPageFlowers[1].src}
                alt={firstPageFlowers[1].alt}
                eager
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="absolute bottom-1.5 inset-x-0 text-center font-hand text-lg text-maroon">
              My favourite flower
            </figcaption>
          </figure>

          <div className="scrapbook-mat rounded-[2rem] p-3 sm:p-4">
            <div className="relative paper stitched-creme rounded-3xl shadow-polaroid p-5 md:p-8 border border-crimson/20">
              <span
                className="tape-creme -top-3.5 left-1/2 -ml-11"
                aria-hidden="true"
              />

              <span className="inline-block crimson-ribbon rounded-full px-4 py-1 text-xs uppercase tracking-[0.2em] mb-2">
                Our Scrapbook
              </span>

              <h1 className="font-display text-5xl md:text-6xl text-crimson">
                2026
              </h1>

              <div className="stitched-divider max-w-md mx-auto my-3" />

              <div className="grid sm:grid-cols-2 gap-8 mt-4">
                <CalendarMonth
                  y={2026}
                  m={10}
                  name="November"
                  mark={25}
                  delay={0.8}
                  label="8:14 AM. The moment you first said 'I love you'"
                />
                <CalendarMonth
                  y={2026}
                  m={11}
                  name="December"
                  mark={25}
                  delay={2.6}
                  label="One month of us. A lifetime to go"
                />
              </div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 3.6 }}
                className="font-script text-2xl text-maroon/80 mt-6"
              >
                আমার বউটা
              </motion.p>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-2 font-script text-2xl md:text-3xl text-maroon">
          {INTRO_LINES.map((line, index) => (
            <motion.p
              key={line}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 5 + index * 1.4, duration: 1 }}
            >
              {line}
            </motion.p>
          ))}
        </div>

        <motion.button
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 9.4 }}
          onClick={onEnter}
          className="mt-8 px-8 py-3.5 rounded-full bg-crimson text-linen font-display text-lg shadow-vintage border-2 border-cream/70 hover:bg-cherry hover:scale-105 transition"
        >
          Enter our little universe
        </motion.button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 10 }}
          className="mt-5 font-hand text-xl text-muted"
        >
          To my Moon, From your Sun
        </motion.p>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <PageTransition>
      <Particles />

      <section className="text-center pt-4 md:pt-6 relative z-10 max-w-5xl mx-auto">
        {/* Layered crimson cardstock backing mat holding the creme scrapbook page */}
        <div className="scrapbook-mat rounded-[2.2rem] p-3 sm:p-5 md:p-6 relative">
          {/* Corner decorative tape holding the whole spread */}
          <span
            aria-hidden="true"
            className="tape-creme -top-3.5 left-8 -rotate-12 hidden sm:block"
          />
          <span
            aria-hidden="true"
            className="tape-creme -top-3.5 right-8 rotate-12 hidden sm:block"
          />

          <div className="relative paper stitched-creme rounded-[1.7rem] px-4 py-8 sm:px-8 sm:py-10 md:px-10 md:py-12 border border-crimson/20">
            {/* Postage stamp scrapbook badge */}
            <div className="flex justify-center mb-7">
              <span className="postage-stamp inline-flex items-center gap-2 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-crimson font-medium -rotate-1">
                <Heart size={13} fill="currentColor" />
                Mistu &amp; Mista · Chapter. 01
                <Heart size={13} fill="currentColor" />
              </span>
            </div>

            {/* Real Blue Lilies & Sunflowers polaroid gallery */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6 md:gap-7 max-w-4xl mx-auto">
              {firstPageFlowers.map((flower, idx) => (
                <figure
                  key={flower.src}
                  className={`relative polaroid-frame p-2 pb-9 sm:pb-10 transition-transform duration-300 hover:scale-[1.03] hover:z-20 ${flower.tilt} ${
                    idx === 1 || idx === 2 ? 'md:-mt-3' : 'md:mt-2'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`${flower.tape} -top-3 left-1/2 -ml-11 scale-[0.65] sm:scale-75`}
                  />
                  <span
                    aria-hidden="true"
                    className="photo-corner photo-corner-tl"
                  />
                  <span
                    aria-hidden="true"
                    className="photo-corner photo-corner-tr"
                  />
                  <span
                    aria-hidden="true"
                    className="photo-corner photo-corner-bl"
                  />
                  <span
                    aria-hidden="true"
                    className="photo-corner photo-corner-br"
                  />
                  <div className="aspect-[4/5] overflow-hidden grid place-items-center bg-blush/70 border border-crimson/20">
                    <LilyPhoto
                      src={flower.src}
                      alt={flower.alt}
                      eager
                      size={90}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="absolute bottom-2 inset-x-0 text-center font-hand text-xl text-crimson">
                    {flower.caption}
                  </figcaption>
                </figure>
              ))}
            </div>

            <div className="stitched-divider max-w-xl mx-auto mt-10 mb-7" />

            <h1 className="font-display text-5xl sm:text-6xl md:text-8xl text-crimson drop-shadow-sm leading-none">
              A MONTH OF US
            </h1>

            <p className="font-script text-3xl md:text-4xl text-maroon mt-3">
              And a lifetime to go
            </p>

            <div className="mt-8">
              <Counter />
            </div>

            <div className="mt-10 flex items-center justify-center gap-3 text-muted">
              <span className="w-10 border-t border-dashed border-crimson/40" />
              <p className="font-hand text-2xl text-maroon/80">
                In every lifetime, in every universe, in every timeline, I love you always, forever and beyond
              </p>
              <span className="w-10 border-t border-dashed border-crimson/40" />
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
