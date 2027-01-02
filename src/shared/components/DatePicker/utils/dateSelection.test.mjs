import { strict as assert } from "node:assert";
import { test } from "node:test";
import dayjs from "dayjs";
import {
  getDateRange,
  getLastWeekdayDate,
  getWeeklyDates,
  limitDates,
  toggleDate,
} from "./dateSelection.ts";

test("limitDates keeps selections up to the limit and discards larger ones", () => {
  const range = (days) => getDateRange(dayjs("2026-03-01"), dayjs("2026-03-01").add(days - 1, "day"));
  assert.equal(limitDates(range(15), 15).length, 15);
  assert.deepEqual(limitDates(range(16), 15), []);
  assert.equal(limitDates(range(16)).length, 16);
});

const format = (dates) => dates.map((date) => date.format("YYYY-MM-DD"));

test("toggleDate adds a day and removes it regardless of its time", () => {
  const added = toggleDate([], dayjs("2026-03-10T15:00:00"));
  assert.deepEqual(format(added), ["2026-03-10"]);
  assert.deepEqual(toggleDate(added, dayjs("2026-03-10T23:00:00")), []);
});

test("getDateRange includes both ends and rejects unusable ranges", () => {
  assert.deepEqual(
    format(getDateRange(dayjs("2026-02-27"), dayjs("2026-03-01"))),
    ["2026-02-27", "2026-02-28", "2026-03-01"]
  );
  assert.deepEqual(getDateRange(dayjs("2026-03-02"), dayjs("2026-03-01")), []);
  assert.deepEqual(getDateRange(null, dayjs("2026-03-01")), []);
  assert.deepEqual(getDateRange(dayjs("0202-03-01"), dayjs("2026-03-01")), []);
});

test("getLastWeekdayDate includes the reference day", () => {
  const wednesday = dayjs("2026-12-30");
  assert.equal(getLastWeekdayDate(3, wednesday).format("YYYY-MM-DD"), "2026-12-30");
  assert.equal(getLastWeekdayDate(4, wednesday).format("YYYY-MM-DD"), "2026-12-24");
  assert.equal(getLastWeekdayDate(0, wednesday).format("YYYY-MM-DD"), "2026-12-27");
});

test("getWeeklyDates counts the start date as one of the N dates", () => {
  const monday = dayjs("2027-01-04");
  assert.deepEqual(format(getWeeklyDates(monday, 3)), ["2027-01-04", "2026-12-28", "2026-12-21"]);
  assert.deepEqual(getWeeklyDates(monday, 0), []);
  assert.deepEqual(getWeeklyDates(monday, -2), []);
});
