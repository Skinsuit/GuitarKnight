// The countdown to the Christmas Recital, shown on the Quest screen and on the recital's map.
// The date lives here; change RECITAL_DATE for next year's recital.

/** The day of the recital (local time). */
export const RECITAL_DATE = '2027-01-30';

/** Whole days from `now` until the day `date` (YYYY-MM-DD, local time): 0 on the day, negative after. */
export function daysUntil(date: string, now = Date.now()): number {
  const [y, m, d] = date.split('-').map(Number);
  const day = new Date(y, m - 1, d).getTime();
  const today = new Date(now);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.round((day - start) / 86_400_000);
}

/** "Saturday 30 January" */
export function longDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

/** The line to show, or null once the recital is over. */
export function recitalCountdown(now = Date.now(), date = RECITAL_DATE): string | null {
  const n = daysUntil(date, now);
  if (n < 0) return null;
  if (n === 0) return 'The Christmas Recital is today. Good luck!';
  if (n === 1) return 'The Christmas Recital is tomorrow!';
  return `${n} days to the Christmas Recital (${longDate(date)})`;
}
