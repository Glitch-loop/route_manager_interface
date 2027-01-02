import dayjs, { type Dayjs } from "dayjs";

export const maxWeeksToContemplate = 520;

// Partially typed years (e.g. 0002) would otherwise produce huge ranges
export function isUsableDate(date: Dayjs | null): date is Dayjs {
  return date !== null && date.isValid() && date.year() >= 1900 && date.year() <= 2099;
}

export function toggleDate(dates: Dayjs[], date: Dayjs): Dayjs[] {
  const remainingDates = dates.filter((current) => !current.isSame(date, "day"));

  return remainingDates.length < dates.length
    ? remainingDates
    : [...dates, date.startOf("day")];
}

export function getDateRange(fromDate: Dayjs | null, toDate: Dayjs | null): Dayjs[] {
  if (!isUsableDate(fromDate) || !isUsableDate(toDate)) return [];

  const dates: Dayjs[] = [];
  for (
    let date = fromDate.startOf("day");
    !date.isAfter(toDate, "day");
    date = date.add(1, "day")
  ) {
    dates.push(date);
  }

  return dates;
}

// An oversized selection is discarded rather than silently truncated
export function limitDates(dates: Dayjs[], maxDates?: number): Dayjs[] {
  return maxDates !== undefined && dates.length > maxDates ? [] : dates;
}

// weekday follows dayjs: Sunday = 0, ..., Saturday = 6
export function getLastWeekdayDate(weekday: number, referenceDate: Dayjs = dayjs()): Dayjs {
  const daysBack = (referenceDate.day() - weekday + 7) % 7;

  return referenceDate.subtract(daysBack, "day").startOf("day");
}

export function getWeeklyDates(startsAt: Dayjs, count: number): Dayjs[] {
  const length = Math.min(Math.max(Math.floor(count) || 0, 0), maxWeeksToContemplate);

  return Array.from({ length }, (_, index) =>
    startsAt.subtract(index, "week").startOf("day")
  );
}
