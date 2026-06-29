// Spaced repetition intervals (in days) keyed by revision number.
// Revision 1 -> +1 day, 2 -> +3, 3 -> +7, 4 -> +14, 5 -> +30, then stays at 30.
export const INTERVALS = [1, 3, 7, 14, 30];

export const intervalForRevision = (revisionNumber) => {
  const idx = Math.min(Math.max(revisionNumber, 1), INTERVALS.length) - 1;
  return INTERVALS[idx];
};

// Returns a Date `days` from the given base date (defaults to now), at start of day.
export const addDays = (days, base = new Date()) => {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
};

export const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const endOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

// Compute the scheduled date for a given revision number relative to a base date.
export const scheduleForRevision = (revisionNumber, base = new Date()) =>
  addDays(intervalForRevision(revisionNumber), base);

// Spec-named alias: returns the next revision Date for a given revision number.
export const getNextRevisionDate = (currentRevisionNumber, base = new Date()) =>
  scheduleForRevision(currentRevisionNumber, base);
