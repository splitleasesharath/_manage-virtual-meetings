/**
 * Timezone Utilities for Virtual Meeting Management
 * Handles timezone conversions and formatting
 */

import { format, formatInTimeZone } from 'date-fns-tz';

// Common timezone identifiers
export const TIMEZONES = {
  EST: 'America/New_York', // EST (handles DST automatically)
  US_EASTERN: 'US/Eastern',
  UTC: 'UTC',
  PST: 'America/Los_Angeles',
  CST: 'America/Chicago',
  MST: 'America/Denver',
} as const;

// Date format patterns
export const DATE_FORMATS = {
  FULL: "h:mm a MMMM d, yyyy", // "9:18 AM January 13, 2026"
  SHORT: "MMM d, yyyy h:mm a", // "Jan 13, 2026 9:18 AM"
  TIME_ONLY: "h:mm a", // "9:18 AM"
  DATE_ONLY: "MMMM d, yyyy", // "January 13, 2026"
  ISO: "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
} as const;

/**
 * Get the user's local timezone
 */
export function getUserTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Format a date in a specific timezone
 */
export function formatDateInTimezone(
  date: Date | string,
  timezone: string,
  formatPattern: string = DATE_FORMATS.FULL
): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  try {
    return formatInTimeZone(dateObj, timezone, formatPattern);
  } catch (error) {
    console.error('Error formatting date:', error);
    return format(dateObj, formatPattern);
  }
}

/**
 * Format a date in user's local timezone
 */
export function formatDateLocal(
  date: Date | string,
  formatPattern: string = DATE_FORMATS.FULL
): string {
  return formatDateInTimezone(date, getUserTimezone(), formatPattern);
}

/**
 * Format a date in EST
 */
export function formatDateEST(
  date: Date | string,
  formatPattern: string = DATE_FORMATS.FULL
): string {
  return formatDateInTimezone(date, TIMEZONES.EST, formatPattern);
}

/**
 * Format a date in US/Eastern (same as EST but explicit)
 */
export function formatDateUSEastern(
  date: Date | string,
  formatPattern: string = DATE_FORMATS.FULL
): string {
  return formatDateInTimezone(date, TIMEZONES.US_EASTERN, formatPattern);
}

/**
 * Get multiple timezone representations of a date
 */
export interface TimezoneDisplay {
  userTimezone: string;
  userTimezoneLabel: string;
  est: string;
  usEastern: string;
  database: string;
}

export function getMultipleTimezoneDisplays(
  date: Date | string,
  formatPattern: string = DATE_FORMATS.FULL
): TimezoneDisplay {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const userTz = getUserTimezone();

  return {
    userTimezone: formatDateInTimezone(dateObj, userTz, formatPattern),
    userTimezoneLabel: userTz,
    est: formatDateEST(dateObj, formatPattern),
    usEastern: formatDateUSEastern(dateObj, formatPattern),
    database: dateObj.toISOString(),
  };
}

/**
 * Format multiple dates with timezone displays
 */
export function formatDatesWithTimezones(
  dates: Date[],
  formatPattern: string = DATE_FORMATS.FULL
): TimezoneDisplay[] {
  return dates.map((date) => getMultipleTimezoneDisplays(date, formatPattern));
}

/**
 * Check if two dates are on the same day in a given timezone
 */
export function isSameDayInTimezone(
  date1: Date,
  date2: Date,
  timezone: string = getUserTimezone()
): boolean {
  const format1 = formatDateInTimezone(date1, timezone, 'yyyy-MM-dd');
  const format2 = formatDateInTimezone(date2, timezone, 'yyyy-MM-dd');
  return format1 === format2;
}

/**
 * Get the start of day in a specific timezone
 */
export function getStartOfDayInTimezone(
  date: Date,
  timezone: string = getUserTimezone()
): Date {
  const dateStr = formatDateInTimezone(date, timezone, 'yyyy-MM-dd');
  return new Date(`${dateStr}T00:00:00`);
}

/**
 * Parse a time string (e.g., "08:00", "14:30") to hours and minutes
 */
export function parseTimeString(timeString: string): { hours: number; minutes: number } {
  const [hours, minutes] = timeString.split(':').map(Number);
  return { hours: hours || 0, minutes: minutes || 0 };
}

/**
 * Create a date from a date and time string
 */
export function createDateWithTime(date: Date, timeString: string): Date {
  const { hours, minutes } = parseTimeString(timeString);
  const newDate = new Date(date);
  newDate.setHours(hours, minutes, 0, 0);
  return newDate;
}

/**
 * Get array of time slots for a day (hourly increments)
 */
export function getTimeSlots(
  startHour: number = 8,
  endHour: number = 18
): string[] {
  const slots: string[] = [];
  for (let hour = startHour; hour <= endHour; hour++) {
    slots.push(`${hour.toString().padStart(2, '0')}:00`);
  }
  return slots;
}

/**
 * Format time slot for display
 */
export function formatTimeSlot(timeString: string): string {
  const { hours, minutes } = parseTimeString(timeString);
  const period = hours >= 12 ? 'pm' : 'am';
  const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  const displayMinutes = minutes.toString().padStart(2, '0');
  return `${displayHour}:${displayMinutes} ${period}`;
}
