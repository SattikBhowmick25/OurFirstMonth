import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  Pencil,
  Plus,
} from 'lucide-react';
import PageTransition from '../components/PageTransition.jsx';
import TimelineCard from '../components/TimelineCard.jsx';
import useTimeline from '../hooks/useTimeline.js';
import useNow from '../hooks/useNow.js';

export default function OurStory() {
  const api = useTimeline();
  const now = useNow();
  const { items } = api;
  const trackRef = useRef(null);
  const [editing, setEditing] = useState(false);

  // Open /story?edit=1 on your own device to edit entries.
  const [searchParams] = useSearchParams();
  const canEdit = searchParams.get('edit') === '1';

  const scrollByPage = (direction) => {
    trackRef.current?.scrollBy({
      left: direction * Math.min(780, window.innerWidth * 0.9),
      behavior: 'smooth',
    });
  };

  const jumpToCard = (id) => {
    document.getElementById(`c${id}`)?.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  };

  const arrowButton =
    'p-3 rounded-full bg-linen border border-violet text-crimson shadow-vintage hover:bg-crimson hover:text-linen transition';

  return (
    <PageTransition>
      <h1 className="font-script text-5xl md:text-7xl text-center text-maroon">
        Our Story
      </h1>
      <p className="text-center font-hand text-2xl text-crimson mt-2">
        swipe through our pages
      </p>

      {/* Heart chapter progress bar */}
      <div className="hscroll flex items-center justify-start md:justify-center gap-1.5 overflow-x-auto mt-8 py-2.5 border-y-2 border-dashed border-crimson/35 bg-cream/70 rounded-full px-4 max-w-4xl mx-auto">
        {items.map((entry) => (
          <button
            key={entry.id}
            type="button"
            aria-label={entry.title}
            title={entry.title}
            onClick={() => jumpToCard(entry.id)}
            className={`shrink-0 p-1 transition hover:scale-125 ${
              entry.special
                ? 'text-crimson'
                : 'text-maroon/40 hover:text-crimson'
            }`}
          >
            <Heart size={entry.special ? 22 : 16} fill="currentColor" />
          </button>
        ))}
      </div>

      {/* Horizontal scrapbook track */}
      <div className="relative mt-4">
        <div
          ref={trackRef}
          className="hscroll flex gap-8 overflow-x-auto snap-x snap-mandatory py-8 px-[4vw]"
        >
          {items.map((entry, index) => (
            <TimelineCard
              key={entry.id}
              e={entry}
              i={index}
              editing={editing}
              api={api}
              now={now}
            />
          ))}

          {editing && (
            <button
              type="button"
              onClick={api.add}
              className="snap-center shrink-0 w-[60vw] md:w-72 rounded-3xl border-2 border-dashed border-crimson/40 bg-linen/60 hover:bg-linen text-maroon grid place-items-center font-hand text-2xl transition"
            >
              <span className="text-center">
                <Plus className="mx-auto mb-1 text-crimson" />
                add a memory
              </span>
            </button>
          )}
        </div>

        <button
          type="button"
          aria-label="Previous page"
          className={`${arrowButton} absolute left-0 top-1/2 -translate-y-1/2 hidden md:block`}
          onClick={() => scrollByPage(-1)}
        >
          <ChevronLeft />
        </button>

        <button
          type="button"
          aria-label="Next page"
          className={`${arrowButton} absolute right-0 top-1/2 -translate-y-1/2 hidden md:block`}
          onClick={() => scrollByPage(1)}
        >
          <ChevronRight />
        </button>
      </div>

      {canEdit && (
        <div className="flex flex-wrap justify-center gap-3 mt-6">
          <button
            type="button"
            className="px-5 py-2 rounded-full bg-crimson text-linen flex items-center gap-2 shadow-vintage hover:bg-cherry transition"
            onClick={() => setEditing((prev) => !prev)}
          >
            <Pencil size={18} />
            {editing ? 'Done editing' : 'Edit pages'}
          </button>

          <button
            type="button"
            className="px-5 py-2 rounded-full bg-linen border border-maroon/40 text-maroon flex items-center gap-2 hover:border-crimson hover:text-crimson transition"
            onClick={() =>
              navigator.clipboard
                .writeText(JSON.stringify(items, null, 2))
                .then(() =>
                  alert('Copied. Paste into timeline.js to make it permanent.')
                )
            }
          >
            <Download size={18} />
            Copy as data
          </button>
        </div>
      )}
    </PageTransition>
  );
}
