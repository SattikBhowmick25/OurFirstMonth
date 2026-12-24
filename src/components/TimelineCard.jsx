import { Heart, ImagePlus, Lock, Trash2 } from 'lucide-react';
import { isUnlocked } from '../hooks/useTimeline.js';

function formatDate(date, time) {
  const formattedDate = new Date(`${date}T00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  if (!time) return formattedDate;

  const formattedTime = new Date(`2000-01-01T${time}`).toLocaleTimeString(
    'en-US',
    {
      hour: 'numeric',
      minute: '2-digit',
    }
  );

  return `${formattedDate}, ${formattedTime}`;
}

function resizeImage(file) {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const scale = Math.min(1, 900 / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve('');
    };

    img.src = objectUrl;
  });
}

const inputClass =
  'w-full bg-linen/90 border border-crimson/30 rounded-lg px-2.5 py-1.5 text-maroon focus:border-crimson focus:outline-none';

export default function TimelineCard({
  e: entry,
  i: index,
  editing,
  api,
  now,
}) {
  const open = isUnlocked(entry, now) || editing;

  return (
    <article
      id={`c${entry.id}`}
      className="snap-center shrink-0 w-[88vw] md:w-[780px] relative"
    >
      {/* Layered crimson cardstock backing peeking behind the creme page */}
      <div
        aria-hidden="true"
        className={`hidden sm:block absolute inset-0 rounded-3xl bg-crimson/90 border-2 border-dashed border-cream/40 shadow-polaroid ${
          index % 2 ? 'rotate-1 translate-x-1.5 translate-y-1.5' : '-rotate-1 -translate-x-1.5 translate-y-1.5'
        }`}
      />
      <div className="relative paper stitched-creme rounded-3xl shadow-polaroid border border-crimson/25 text-maroon p-5 md:p-8 grid md:grid-cols-2 gap-6 h-full">
      {/* Polaroid photo frame */}
      <div className="relative">
        <span className="tape -top-3 left-1/2 -ml-11" aria-hidden="true" />
        <label
          className={`block relative polaroid-frame p-3 pb-12 ${
            index % 2 ? '-rotate-2' : 'rotate-2'
          } ${editing ? 'cursor-pointer' : ''}`}
        >
          <span className="photo-corner photo-corner-tl" aria-hidden="true" />
          <span className="photo-corner photo-corner-tr" aria-hidden="true" />
          <span className="photo-corner photo-corner-bl" aria-hidden="true" />
          <span className="photo-corner photo-corner-br" aria-hidden="true" />
          <div className="aspect-[4/5] bg-blush/60 grid place-items-center overflow-hidden rounded-sm border border-crimson/15">
            {open && entry.image ? (
              <img
                loading="lazy"
                src={entry.image}
                alt={entry.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center text-crimson/70 px-3">
                {editing ? (
                  <ImagePlus className="mx-auto mb-1" />
                ) : (
                  <Heart className="mx-auto mb-1" />
                )}
                <p className="font-hand text-xl">
                  {editing ? 'tap to add a photo' : 'photo coming soon'}
                </p>
              </div>
            )}
          </div>

          <p className="absolute bottom-2 inset-x-0 text-center font-hand text-xl text-maroon">
            {formatDate(entry.date, entry.time)}
          </p>

          {editing && (
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                const resized = await resizeImage(file);
                if (resized) {
                  api.edit(entry.id, { image: resized });
                }
              }}
            />
          )}
        </label>
      </div>

      {/* Chapter story content */}
      <div className="flex flex-col relative">
        <p className="font-hand text-2xl text-crimson">
          Chapter {String(entry.chapter).padStart(2, '0')}
        </p>

        {editing ? (
          <div className="space-y-2 mt-1">
            <input
              className={`${inputClass} font-script text-2xl`}
              value={entry.title}
              onChange={(event) =>
                api.edit(entry.id, { title: event.target.value })
              }
            />
            <input
              type="date"
              className={inputClass}
              value={entry.date}
              onChange={(event) =>
                api.edit(entry.id, { date: event.target.value })
              }
            />
            <textarea
              rows={8}
              className={`${inputClass} leading-relaxed`}
              value={entry.description}
              onChange={(event) =>
                api.edit(entry.id, { description: event.target.value })
              }
            />
            <button
              type="button"
              className="text-sm text-crimson hover:text-maroon flex items-center gap-1 pt-1 transition"
              onClick={() => {
                if (confirm('Delete this memory?')) {
                  api.remove(entry.id);
                }
              }}
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        ) : open ? (
          <>
            <h3 className="font-script text-4xl leading-tight text-maroon mt-1">
              {entry.title}
            </h3>
            <p className="mt-3 whitespace-pre-line leading-relaxed text-maroon/90">
              {entry.description}
            </p>
            {entry.letter && entry.date === '2026-12-25' && (
              <p className="mt-4 font-hand text-2xl text-crimson">
                {entry.letter}
              </p>
            )}
          </>
        ) : (
          <>
            <h3 className="font-script text-4xl text-maroon mt-1">
              Not yet...
            </h3>
            <p className="mt-3 flex items-center gap-2 text-muted">
              <Lock size={16} className="text-crimson shrink-0" />
              This page opens on our anniversary, 25 December.
            </p>
          </>
        )}

        {/* Vintage wax-seal heart stamp for milestone chapters */}
        {entry.special && !editing && (
          <span
            aria-label="Milestone chapter"
            className="absolute -bottom-2 -right-2 w-14 h-14 rounded-full bg-crimson grid place-items-center shadow-lg border-4 border-wine"
          >
            <Heart className="text-linen" size={22} fill="currentColor" />
          </span>
        )}
      </div>
      </div>
    </article>
  );
}
