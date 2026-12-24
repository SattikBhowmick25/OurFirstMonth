// Shared date & time helpers anchored to India Standard Time (IST, UTC+05:30).
// Anchoring explicitly prevents timezone drift when the site is opened on devices
// outside India while tracking the exact real-world date and time.

export const TIME_ZONE = 'Asia/Kolkata';
export const IST_OFFSET = '+05:30';

export const START_YEAR = 2026;
export const START_MONTH = 11; // 1-indexed (November)
export const START_DAY = 25;
export const START_HOUR = 8;
export const START_MINUTE = 14;

export const START_DATE = new Date('2026-11-25T08:14:00+05:30');

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function parseISTDate(dateStr, timeStr = '00:00:00') {
  if (!dateStr) return null;
  const normalizedTime =
    timeStr.length === 5 ? `${timeStr}:00` : timeStr || '00:00:00';
  return new Date(`${dateStr}T${normalizedTime}${IST_OFFSET}`);
}

export function splitDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(totalSec / 86400),
    hours: Math.floor(totalSec / 3600) % 24,
    minutes: Math.floor(totalSec / 60) % 60,
    seconds: totalSec % 60,
  };
}

export function getISTParts(nowMs = Date.now()) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  });

  const parts = {};
  for (const part of formatter.formatToParts(new Date(nowMs))) {
    if (part.type !== 'literal') {
      parts[part.type] = Number(part.value);
    }
  }
  return parts;
}

export function formatMilestoneLabel(monthsCount) {
  if (monthsCount === 1) return 'One Month of Us';
  if (monthsCount % 12 === 0) {
    const years = monthsCount / 12;
    return years === 1 ? 'One Year of Us' : `${years} Years of Us`;
  }
  if (monthsCount > 12) {
    const years = Math.floor(monthsCount / 12);
    const rem = monthsCount % 12;
    return `${years} ${years === 1 ? 'Year' : 'Years'}, ${rem} ${rem === 1 ? 'Month' : 'Months'} of Us`;
  }
  return `${monthsCount} Months of Us`;
}

// Returns the next 25th-of-the-month milestone at 08:14 AM IST strictly after `nowMs`.
export function getNextMilestone(nowMs = Date.now()) {
  const { year, month } = getISTParts(nowMs);

  let targetYear = year;
  let targetMonth = month;

  let candidate = new Date(
    `${targetYear}-${pad2(targetMonth)}-${pad2(START_DAY)}T${pad2(START_HOUR)}:${pad2(START_MINUTE)}:00${IST_OFFSET}`
  );

  // If this month's 25th at 8:14 AM IST has already arrived/passed (or precedes start), move to next month.
  if (candidate.getTime() <= nowMs || candidate.getTime() <= START_DATE.getTime()) {
    targetMonth += 1;
    if (targetMonth > 12) {
      targetMonth = 1;
      targetYear += 1;
    }
    candidate = new Date(
      `${targetYear}-${pad2(targetMonth)}-${pad2(START_DAY)}T${pad2(START_HOUR)}:${pad2(START_MINUTE)}:00${IST_OFFSET}`
    );
  }

  // Ensure milestone is never earlier than month 1 (25 Dec 2026).
  let monthsCount =
    (targetYear - START_YEAR) * 12 + (targetMonth - START_MONTH);
  if (monthsCount < 1) {
    monthsCount = 1;
    candidate = new Date(
      `2026-12-25T${pad2(START_HOUR)}:${pad2(START_MINUTE)}:00${IST_OFFSET}`
    );
  }

  return {
    date: candidate,
    monthsCount,
    label: formatMilestoneLabel(monthsCount),
    formattedDate: candidate.toLocaleDateString('en-GB', {
      timeZone: TIME_ZONE,
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
}

export function isDateUnlocked(dateStr, nowMs = Date.now()) {
  if (!dateStr) return true;
  const target = parseISTDate(dateStr);
  return !target || nowMs >= target.getTime();
}

export function getCountdownToDate(dateStr, nowMs = Date.now()) {
  const target = parseISTDate(dateStr);
  if (!target) {
    return { unlocked: true, ...splitDuration(0) };
  }
  const diff = target.getTime() - nowMs;
  if (diff <= 0) {
    return { unlocked: true, ...splitDuration(0) };
  }
  return { unlocked: false, ...splitDuration(diff) };
}

export function formatLiveClock(nowMs = Date.now()) {
  const datePart = new Date(nowMs).toLocaleDateString('en-GB', {
    timeZone: TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const timePart = new Date(nowMs).toLocaleTimeString('en-US', {
    timeZone: TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
  return `${datePart} · ${timePart} IST`;
}

export function formatDisplayDate(dateStr, style = 'long') {
  const parsed = parseISTDate(dateStr);
  if (!parsed) return '';
  return parsed.toLocaleDateString('en-GB', {
    timeZone: TIME_ZONE,
    day: 'numeric',
    month: style,
    year: 'numeric',
  });
}
