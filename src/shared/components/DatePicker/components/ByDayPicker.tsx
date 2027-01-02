"use client";

// Libraries
import { Dispatch, SetStateAction, useState } from "react";
import dayjs, { Dayjs } from "dayjs";

// Components
import { MenuItem, TextField } from "@mui/material";
import { DatePicker as MuiDatePicker } from "@mui/x-date-pickers/DatePicker";
import SelectedDatesList from "@/shared/components/DatePicker/components/SelectedDatesList";

// Utils
import {
  getLastWeekdayDate,
  getWeeklyDates,
  isUsableDate,
  maxWeeksToContemplate,
  toggleDate,
} from "@/shared/components/DatePicker/utils/dateSelection";

type ByDayPickerProps = {
  selectedDates: Dayjs[];
  setSelectedDates: Dispatch<SetStateAction<Dayjs[]>>;
  daysToContemplate: number;
  maxDates?: number;
};

const weekdayOptions: { value: number; label: string }[] = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 0, label: "Domingo" },
];

export default function ByDayPicker({
  selectedDates,
  setSelectedDates,
  daysToContemplate,
  maxDates,
}: ByDayPickerProps) {
  const maxCount = Math.min(maxDates ?? maxWeeksToContemplate, maxWeeksToContemplate);
  const clampCount = (value: string) => (Number(value) > maxCount ? String(maxCount) : value);

  const [weekday, setWeekday] = useState<number | "">("");
  const [startsAt, setStartsAt] = useState<Dayjs | null>(null);
  const [count, setCount] = useState<string>(() => clampCount(String(daysToContemplate)));

  // Regenerating the list also restores previously excluded dates
  const updateDates = (
    newWeekday: number | "",
    newStartsAt: Dayjs | null,
    newCount: string
  ) => {
    const isValidStart =
      isUsableDate(newStartsAt) &&
      newStartsAt.day() === newWeekday &&
      !newStartsAt.isAfter(dayjs(), "day");

    setSelectedDates(isValidStart ? getWeeklyDates(newStartsAt, Number(newCount)) : []);
  };

  const handleWeekdayChange = (newWeekday: number) => {
    const newStartsAt = getLastWeekdayDate(newWeekday);
    setWeekday(newWeekday);
    setStartsAt(newStartsAt);
    updateDates(newWeekday, newStartsAt, count);
  };

  const handleStartsAtChange = (newStartsAt: Dayjs | null) => {
    setStartsAt(newStartsAt);
    updateDates(weekday, newStartsAt, count);
  };

  const handleCountChange = (newCount: string) => {
    const limitedCount = clampCount(newCount);
    setCount(limitedCount);
    updateDates(weekday, startsAt, limitedCount);
  };

  return (
    <div className="flex w-72 flex-col gap-3">
      <TextField
        select
        size="small"
        label="Selecciona un día"
        value={weekday}
        onChange={(event) => handleWeekdayChange(Number(event.target.value))}
        sx={{ backgroundColor: "white" }}
      >
        {weekdayOptions.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
      <MuiDatePicker
        label="Comienza en"
        format="DD/MM/YYYY"
        value={startsAt}
        disabled={weekday === ""}
        disableFuture
        shouldDisableDate={(date) => date.day() !== weekday}
        onChange={handleStartsAtChange}
        slotProps={{ textField: { size: "small", sx: { backgroundColor: "white" } } }}
      />
      <TextField
        type="number"
        size="small"
        label="¿Cuántos días contemplar?"
        value={count}
        onChange={(event) => handleCountChange(event.target.value)}
        slotProps={{ htmlInput: { min: 0, max: maxCount, step: 1 } }}
        sx={{ backgroundColor: "white" }}
      />
      <SelectedDatesList
        title="Fechas anteriores del día"
        dates={selectedDates}
        onRemoveDate={(date) =>
          setSelectedDates((previousDates) => toggleDate(previousDates, date))
        }
      />
    </div>
  );
}
