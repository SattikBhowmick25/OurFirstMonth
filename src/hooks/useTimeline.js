import { useMemo, useState } from 'react';
import { timeline } from '../data/timeline.js';
import { isDateUnlocked } from '../utils/dates.js';

const STORAGE_KEY = 'mou-timeline-v1';

const EMPTY_STATE = {
  patch: {},
  added: [],
  removed: [],
};

export const isUnlocked = (entry, nowMs = Date.now()) =>
  isDateUnlocked(entry.unlockDate, nowMs);

function loadTimelineState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : EMPTY_STATE;
  } catch {
    return EMPTY_STATE;
  }
}

// Base data comes from timeline.js; edits made in the browser (?edit=1)
// are layered on top and saved in this device's localStorage.
export default function useTimeline() {
  const [state, setState] = useState(loadTimelineState);

  const save = (nextState) => {
    setState(nextState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      alert(
        'Browser storage is full. Use smaller photos or put them in /public/photos.'
      );
    }
  };

  const items = useMemo(
    () =>
      [...timeline.filter((e) => !state.removed.includes(e.id)), ...state.added]
        .map((entry) => ({ ...entry, ...state.patch[entry.id] }))
        .sort((a, b) =>
          (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))
        ),
    [state]
  );

  const edit = (id, patch) => {
    save({
      ...state,
      patch: {
        ...state.patch,
        [id]: { ...state.patch[id], ...patch },
      },
    });
  };

  const add = () => {
    save({
      ...state,
      added: [
        ...state.added,
        {
          id: 'n' + Date.now(),
          act: 3,
          date: new Date().toISOString().slice(0, 10),
          time: '',
          chapter: items.length + 1,
          title: 'A new memory',
          description: 'Write it here...',
          image: '',
          category: 'new',
        },
      ],
    });
  };

  const remove = (id) => {
    save({
      ...state,
      removed: [...state.removed, id],
      added: state.added.filter((entry) => entry.id !== id),
    });
  };

  return { items, edit, add, remove };
}
