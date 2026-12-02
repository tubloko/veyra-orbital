type CalendarDetails = {
  reference: string;
  missionName: string;
  cabinName: string;
  departsOn: string;
  returnsOn: string;
  createdAt: Date;
};

const maximumLineOctets = 75;
const encoder = new TextEncoder();

function escapeText(text: string): string {
  return text.replaceAll('\\', '\\\\').replaceAll(';', '\\;').replaceAll(',', '\\,');
}

function foldLine(line: string): string {
  const parts: string[] = [];
  let current = '';
  let currentOctets = 0;
  for (const character of line) {
    const octets = encoder.encode(character).length;
    const limit = parts.length === 0 ? maximumLineOctets : maximumLineOctets - 1;
    if (currentOctets + octets > limit) {
      parts.push(current);
      current = '';
      currentOctets = 0;
    }
    current += character;
    currentOctets += octets;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

function formatDateValue(isoDate: string): string {
  return isoDate.replaceAll('-', '');
}

function addOneDay(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function formatTimestamp(date: Date): string {
  return `${date.toISOString().slice(0, 19).replaceAll(/[-:]/g, '')}Z`;
}

function createEvent(
  kind: 'departure' | 'return',
  isoDate: string,
  details: CalendarDetails,
): string[] {
  const title = kind === 'departure' ? 'Departure' : 'Return';
  return [
    'BEGIN:VEVENT',
    `UID:${details.reference}-${kind}@veyra-orbital`,
    `DTSTAMP:${formatTimestamp(details.createdAt)}`,
    `DTSTART;VALUE=DATE:${formatDateValue(isoDate)}`,
    `DTEND;VALUE=DATE:${formatDateValue(addOneDay(isoDate))}`,
    `SUMMARY:${escapeText(`Veyra Orbital ${title.toLowerCase()} ${details.missionName}`)}`,
    `DESCRIPTION:${escapeText(`Reference ${details.reference}. Cabin ${details.cabinName}.`)}`,
    'END:VEVENT',
  ];
}

export function createCalendarFile(details: CalendarDetails): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Veyra Orbital//Reservation//EN',
    'CALSCALE:GREGORIAN',
    ...createEvent('departure', details.departsOn, details),
    ...createEvent('return', details.returnsOn, details),
    'END:VCALENDAR',
  ];
  return `${lines.map(foldLine).join('\r\n')}\r\n`;
}
