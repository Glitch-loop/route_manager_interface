import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/es';

// Set the locale globally (similar to moment.locale('es'))
dayjs.locale('es');

/**
 * Formats the current local date as `dddd, DD-MMM-YY` using the active Day.js
 * locale, initialized to Spanish when this module loads.
 */
export function timestamp_standard_format() {
  return dayjs().format('dddd, DD-MMM-YY');
}

/** Formats the current local date and time as `YYYY-MM-DD HH:mm:ss`. */
export function timestamp_format() {
  return dayjs().format('YYYY-MM-DD HH:mm:ss');
}

/** Returns the current local weekday name in the active Day.js locale. */
export function current_day_name() {
  return dayjs().format('dddd');
}

/** Returns the current Unix timestamp in whole seconds. */
export function time_posix_format() {
  return dayjs().unix(); // Returns the POSIX timestamp
}

/**
 * Compares a weekday name with today's localized weekday, ignoring case.
 *
 * @param dayToDetermine - Weekday name in the active Day.js locale.
 */
export function determineCurrentDayByDayName(dayToDetermine:string) {
  return current_day_name().toLocaleLowerCase() === dayToDetermine.toLocaleLowerCase()
}

/**
 * Parses a date string and formats it as `dddd, DD-MMM-YY HH:mm`, capitalizing
 * the first character of the localized result.
 *
 * @returns The formatted date, or Day.js's invalid-date text if parsing fails.
 */
export function cast_string_to_timestamp_standard_format(date:string) {
  return dayjs(date).format('dddd, DD-MMM-YY HH:mm').replace(/^./, (char) => char.toUpperCase());
}

/**
 * Formats a date string or `Date` as `DD-MMM-YY HH:mm` in the active locale.
 *
 * @returns The formatted date, or Day.js's invalid-date text if parsing fails.
 */
export function cast_string_to_date_hour_format(date:string|Date) {
  return dayjs(date).format('DD-MMM-YY HH:mm');
}



/**
 * Formats a parsed date string as 24-hour time (`HH:mm`).
 *
 * @returns The formatted time, or Day.js's invalid-date text if parsing fails.
 */
export function cast_string_to_hour_format(date:string) {
  return dayjs(date).format('HH:mm');
}

/**
 * Calculates the absolute difference between two parsed dates in whole seconds.
 *
 * @returns A non-negative difference, or `NaN` if either date is invalid.
 */
export function differenceBetweenDatesInSeconds(firstDate:string, secondDate:string):number {
  const date1:Dayjs = dayjs(firstDate);
  const date2:Dayjs = dayjs(secondDate);
 
  const diffInSeconds = Math.abs(date1.diff(date2, "seconds"));
  
  return diffInSeconds
}

/**
 * Formats the absolute difference between two parsed dates as `HH:mm:ss`.
 * Hours are not capped at 24.
 *
 * @returns The formatted difference; invalid dates produce `NaN:NaN:NaN`.
 */
export function differenceBetweenDatesWithFormat(firstDate:string, secondDate:string):string {
  const date1:Dayjs = dayjs(firstDate);
  const date2:Dayjs = dayjs(secondDate);
 
  const diffInSeconds = Math.abs(date1.diff(date2, "seconds"));
  
  const hours = Math.floor(diffInSeconds / 3600);
  const minutes = Math.floor((diffInSeconds % 3600) / 60);
  const seconds = diffInSeconds % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Maps a duration to a green-to-red RGB color, clamping values below zero to
 * green and values at or above one hour to red.
 *
 * @param seconds - Duration in seconds.
 * @returns A CSS `rgb(r,g,0)` string.
 */
export function getColorDependingOnTheDifferenceOfDates(seconds:number):string {
   // Define the max threshold (1 hour = 3600s)
   const maxSeconds = 3600; 

   // Normalize the value to a range between 0 (green) and 1 (red)
   const normalized = Math.min(1, Math.max(0, seconds / maxSeconds));
 
   // Interpolate colors manually
   const red = Math.round(255 * normalized); // More red as time increases
   const green = Math.round(255 * (1 - normalized)); // Less green as time increases
 
   return `rgb(${red},${green},0)`;
}


/**
 * Checks whether the first parsed date is at or after the second.
 *
 * Equality returns `true`. Invalid dates also return `true` because Day.js
 * reports that the first date is not before the second.
 */
export function isDateGreater(a:string, b:string):boolean {
  const date1:Dayjs = dayjs(a);
  const date2:Dayjs = dayjs(b);
  let isGreater:boolean = false;

  if (date1.isBefore(date2)) {
    isGreater = false;
  } else {
    isGreater = true;
  }

  return isGreater;
}