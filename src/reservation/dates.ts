const longDateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function parseIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00Z`);
}

export function formatLongDate(isoDate: string): string {
  return longDateFormat.format(parseIsoDate(isoDate));
}

export function formatDate(isoDate: string): string {
  return dateFormat.format(parseIsoDate(isoDate));
}
