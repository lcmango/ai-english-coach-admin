import dayjs from 'dayjs';

/** Convert calendar dates in the browser timezone to UTC instants for API filters. */
export function localDayBounds(fromDate?: string, toDate?: string) {
  return {
    from: fromDate && dayjs(fromDate).startOf('day').toISOString(),
    // Add a calendar day rather than 24 hours to handle daylight-saving transitions.
    nextDay: toDate && dayjs(toDate).add(1, 'day').startOf('day').toISOString(),
  };
}
