/**
 * Quantum Calendar Synchronization Utility
 * Generates standard RFC 5545 iCalendar (.ics) files and direct web calendar deep links
 * (Google Calendar, Outlook Web, Office 365, Apple Calendar, Yahoo Calendar).
 */

export interface CalendarSyncOptions {
  title: string;
  description: string;
  location?: string;
  startDate: Date;
  endDate?: Date;
  durationMinutes?: number;
  isRecurringDaily?: boolean;
  recurrenceDays?: number; // e.g. 30 for month cycle
  alarmMinutesBefore?: number;
  categories?: string[];
  url?: string;
}

/**
 * Format a Date object into UTC iCal format: YYYYMMDDTHHmmssZ
 */
export function formatIcsDate(date: Date, isUtc: boolean = true): string {
  if (isUtc) {
    const pad = (n: number) => String(n).padStart(2, '0');
    return (
      date.getUTCFullYear() +
      pad(date.getUTCMonth() + 1) +
      pad(date.getUTCDate()) +
      'T' +
      pad(date.getUTCHours()) +
      pad(date.getUTCMinutes()) +
      pad(date.getUTCSeconds()) +
      'Z'
    );
  } else {
    const pad = (n: number) => String(n).padStart(2, '0');
    return (
      date.getFullYear() +
      pad(date.getMonth() + 1) +
      pad(date.getDate()) +
      'T' +
      pad(date.getHours()) +
      pad(date.getMinutes()) +
      pad(date.getSeconds())
    );
  }
}

/**
 * Format date for Google Calendar URL (YYYYMMDDTHHmmssZ)
 */
export function formatGoogleDate(date: Date): string {
  return formatIcsDate(date, true);
}

/**
 * Generate a standard .ics (iCalendar) file string
 */
export function generateIcsContent(options: CalendarSyncOptions): string {
  const {
    title,
    description,
    location = 'Quantum Sanctuary · Внутреннее пространство',
    startDate,
    durationMinutes = 15,
    isRecurringDaily = false,
    recurrenceDays = 30,
    alarmMinutesBefore = 10,
    categories = ['Квантовое Намерение', 'Практика Осознанности', 'QuantumBless']
  } = options;

  const endDate = options.endDate || new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  const now = new Date();
  const uid = `qb-intention-${Date.now()}-${Math.random().toString(36).substring(2, 9)}@quantumbless.app`;

  // Escape special chars according to RFC 5545
  const escapeIcsText = (str: string) =>
    str
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//QuantumBless QPU//Intentions Sync 2.0//RU',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Квантовые Намерения & Цели',
    'X-WR-TIMEZONE:UTC',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatIcsDate(now, true)}`,
    `DTSTART:${formatIcsDate(startDate, true)}`,
    `DTEND:${formatIcsDate(endDate, true)}`,
    `SUMMARY:${escapeIcsText(title)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `CATEGORIES:${categories.join(',')}`,
    'STATUS:CONFIRMED',
    'TRANSP:TRANSPARENT'
  ];

  if (isRecurringDaily && recurrenceDays > 1) {
    lines.push(`RRULE:FREQ=DAILY;COUNT=${recurrenceDays}`);
  }

  // Add notification/alarm
  if (alarmMinutesBefore > 0) {
    lines.push(
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:Напоминание: ${escapeIcsText(title)}`,
      `TRIGGER:-PT${alarmMinutesBefore}M`,
      'END:VALARM'
    );
  }

  lines.push('END:VEVENT', 'END:VCALENDAR');

  return lines.join('\r\n');
}

/**
 * Trigger download of .ics file in browser
 */
export function downloadIcsFile(options: CalendarSyncOptions, filenamePrefix: string = 'quantum_intention'): boolean {
  try {
    const icsString = generateIcsContent(options);
    const blob = new Blob([icsString], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = options.startDate.toISOString().slice(0, 10);
    link.download = `${filenamePrefix}_${dateStr}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch (err) {
    console.error('Failed to download .ics file:', err);
    return false;
  }
}

/**
 * Generate Direct Web Link for Google Calendar
 */
export function getGoogleCalendarUrl(options: CalendarSyncOptions): string {
  const {
    title,
    description,
    location = 'Quantum Sanctuary',
    startDate,
    durationMinutes = 15,
    isRecurringDaily = false,
    recurrenceDays = 30
  } = options;

  const endDate = options.endDate || new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  const startStr = formatGoogleDate(startDate);
  const endStr = formatGoogleDate(endDate);

  let url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
    title
  )}&dates=${startStr}/${endStr}&details=${encodeURIComponent(description)}&location=${encodeURIComponent(location)}`;

  if (isRecurringDaily && recurrenceDays > 1) {
    url += `&recur=${encodeURIComponent(`RRULE:FREQ=DAILY;COUNT=${recurrenceDays}`)}`;
  }

  return url;
}

/**
 * Generate Direct Web Link for Outlook Web (Live/Hotmail)
 */
export function getOutlookWebUrl(options: CalendarSyncOptions): string {
  const {
    title,
    description,
    location = 'Quantum Sanctuary',
    startDate,
    durationMinutes = 15
  } = options;

  const endDate = options.endDate || new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  const isoStart = startDate.toISOString();
  const isoEnd = endDate.toISOString();

  return `https://outlook.live.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(
    title
  )}&body=${encodeURIComponent(description)}&location=${encodeURIComponent(
    location
  )}&startdt=${encodeURIComponent(isoStart)}&enddt=${encodeURIComponent(
    isoEnd
  )}&path=%2Fcalendar%2Faction%2Fcompose&rru=addevent`;
}

/**
 * Generate Direct Web Link for Microsoft 365 (Office 365)
 */
export function getOffice365Url(options: CalendarSyncOptions): string {
  const {
    title,
    description,
    location = 'Quantum Sanctuary',
    startDate,
    durationMinutes = 15
  } = options;

  const endDate = options.endDate || new Date(startDate.getTime() + durationMinutes * 60 * 1000);
  const isoStart = startDate.toISOString();
  const isoEnd = endDate.toISOString();

  return `https://outlook.office.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(
    title
  )}&body=${encodeURIComponent(description)}&location=${encodeURIComponent(
    location
  )}&startdt=${encodeURIComponent(isoStart)}&enddt=${encodeURIComponent(
    isoEnd
  )}&path=%2Fcalendar%2Faction%2Fcompose&rru=addevent`;
}

/**
 * Generate Direct Web Link for Yahoo Calendar
 */
export function getYahooCalendarUrl(options: CalendarSyncOptions): string {
  const {
    title,
    description,
    location = 'Quantum Sanctuary',
    startDate,
    durationMinutes = 15
  } = options;

  const pad = (n: number) => String(n).padStart(2, '0');
  const durHours = pad(Math.floor(durationMinutes / 60));
  const durMins = pad(durationMinutes % 60);
  const durStr = `${durHours}${durMins}`;

  const st = formatIcsDate(startDate, true);

  return `https://calendar.yahoo.com/?v=60&title=${encodeURIComponent(
    title
  )}&desc=${encodeURIComponent(description)}&in_loc=${encodeURIComponent(
    location
  )}&st=${st}&dur=${durStr}`;
}
