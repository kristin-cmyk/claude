/**
 * Timezone helpers (README §4.3: "store scheduled times in UTC; capture the
 * user's timezone and convert"). The agency works across IL/MO/FL clients, so a
 * "9:30 AM" schedule must mean 9:30 in the user's zone, stored as a UTC instant.
 *
 * Implemented with `Intl` so there's no date-library dependency.
 */

/** Offset (ms) of `timeZone` at the given instant: tzWallTime - utc. */
function tzOffsetMs(timeZone: string, instant: Date): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  const parts = dtf.formatToParts(instant);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return asUtc - instant.getTime();
}

/**
 * Convert a wall-clock date+time in an IANA timezone to a UTC epoch (ms).
 * @param date "YYYY-MM-DD"  @param time "HH:MM"  @param timeZone e.g. "America/Chicago"
 */
export function zonedDateTimeToUtcMs(date: string, time: string, timeZone: string): number {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  if ([y, m, d, hh, mm].some((n) => !Number.isFinite(n))) {
    throw new Error(`Invalid date/time: ${date} ${time}`);
  }
  const utcGuess = Date.UTC(y!, m! - 1, d!, hh!, mm!);
  // One correction pass handles the offset; re-check around DST boundaries.
  const offset = tzOffsetMs(timeZone, new Date(utcGuess));
  const corrected = utcGuess - offset;
  const offset2 = tzOffsetMs(timeZone, new Date(corrected));
  return offset2 === offset ? corrected : utcGuess - offset2;
}
