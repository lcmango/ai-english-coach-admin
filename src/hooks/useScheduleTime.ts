import { useIntl } from '@umijs/max';

/** List dates, detail dates and the calendar filter all use the browser's timezone. */
export function useScheduleTime() {
  const { formatDate } = useIntl();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return {
    timeZone,
    formatScheduleTime: (time: string) =>
      formatDate(time, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone,
      }),
  };
}
