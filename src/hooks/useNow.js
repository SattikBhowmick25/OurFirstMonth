import { useEffect, useState } from 'react';

// Live wall-clock hook synced to exact second boundaries.
// Also resyncs immediately whenever the tab regains focus or visibility
// so timers never stall or drift after sleeping/backgrounding.
export default function useNow() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let timeoutId;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      const current = Date.now();
      setNow(current);
      // Schedule next update right after the next whole second rolls over.
      const delay = 1000 - (current % 1000) + 15;
      timeoutId = window.setTimeout(tick, delay);
    };

    const resync = () => {
      window.clearTimeout(timeoutId);
      tick();
    };

    tick();
    document.addEventListener('visibilitychange', resync);
    window.addEventListener('focus', resync);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', resync);
      window.removeEventListener('focus', resync);
    };
  }, []);

  return now;
}
