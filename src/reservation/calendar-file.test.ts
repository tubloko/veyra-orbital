import { describe, expect, it } from 'vitest';
import { createCalendarFile } from './calendar-file';

const baseDetails = {
  reference: 'VO-9LS2HR',
  missionName: 'VO-02',
  cabinName: 'Nadir',
  departsOn: '2031-05-09',
  returnsOn: '2031-05-16',
  createdAt: new Date('2026-12-02T10:15:30.000Z'),
};

function readLines(file: string): string[] {
  return file.split('\r\n');
}

describe('createCalendarFile', () => {
  it('wraps two events in a calendar, with CRLF line endings', () => {
    const file = createCalendarFile(baseDetails);
    const lines = readLines(file);

    expect(lines[0]).toBe('BEGIN:VCALENDAR');
    expect(lines).toContain('VERSION:2.0');
    expect(lines.filter((line) => line === 'BEGIN:VEVENT')).toHaveLength(2);
    expect(lines.filter((line) => line === 'END:VEVENT')).toHaveLength(2);
    expect(lines.at(-2)).toBe('END:VCALENDAR');
    expect(lines.at(-1)).toBe('');
    expect(file.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/);
  });

  it('makes the departure and the return all-day events', () => {
    const lines = readLines(createCalendarFile(baseDetails));

    expect(lines).toContain('DTSTART;VALUE=DATE:20310509');
    expect(lines).toContain('DTEND;VALUE=DATE:20310510');
    expect(lines).toContain('DTSTART;VALUE=DATE:20310516');
    expect(lines).toContain('DTEND;VALUE=DATE:20310517');
  });

  it('ends an all-day event on the next day across month and year boundaries', () => {
    const lines = readLines(
      createCalendarFile({ ...baseDetails, departsOn: '2031-05-31', returnsOn: '2031-12-31' }),
    );

    expect(lines).toContain('DTEND;VALUE=DATE:20310601');
    expect(lines).toContain('DTEND;VALUE=DATE:20320101');
  });

  it('gives each event a stable unique id and a UTC timestamp', () => {
    const lines = readLines(createCalendarFile(baseDetails));
    const identifiers = lines.filter((line) => line.startsWith('UID:'));

    expect(new Set(identifiers).size).toBe(2);
    expect(identifiers.every((line) => line.includes('VO-9LS2HR'))).toBe(true);
    expect(lines.filter((line) => line === 'DTSTAMP:20261202T101530Z')).toHaveLength(2);
  });

  it('escapes text that has a meaning in iCalendar', () => {
    const file = createCalendarFile({ ...baseDetails, cabinName: 'Wake, aft; "one"\\two' });
    expect(file).toContain('Wake\\, aft\\; "one"\\\\two');
  });

  it('folds lines longer than 75 octets and keeps the text intact', () => {
    const file = createCalendarFile({ ...baseDetails, cabinName: 'Nadir '.repeat(30) });
    const lines = readLines(file);

    expect(lines.every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true);
    const unfolded = file.replaceAll('\r\n ', '');
    expect(unfolded).toContain('Nadir '.repeat(30).trim());
  });

  it('never splits a multi-byte character when folding', () => {
    const file = createCalendarFile({ ...baseDetails, cabinName: 'é'.repeat(100) });
    const unfolded = file.replaceAll('\r\n ', '');

    expect(unfolded).toContain('é'.repeat(100));
    expect(readLines(file).every((line) => new TextEncoder().encode(line).length <= 75)).toBe(true);
  });
});
