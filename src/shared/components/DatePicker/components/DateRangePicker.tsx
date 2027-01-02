"use client";

// Libraries
import { Dispatch, SetStateAction, useState } from "react";
import { Dayjs } from "dayjs";

// Components
import { Button } from "@mui/material";
import { DatePicker as MuiDatePicker } from "@mui/x-date-pickers/DatePicker";

// Utils
import {
  getDateRange,
  isUsableDate,
  limitDates,
} from "@/shared/components/DatePicker/utils/dateSelection";

type DateRangePickerProps = {
  selectedDates: Dayjs[];
  setSelectedDates: Dispatch<SetStateAction<Dayjs[]>>;
  maxDates?: number;
};

export default function DateRangePicker({
  selectedDates,
  setSelectedDates,
  maxDates,
}: DateRangePickerProps) {
  const [initialDates] = useState<Dayjs[]>(() =>
    [...selectedDates].sort((a, b) => a.valueOf() - b.valueOf())
  );
  const [fromDate, setFromDate] = useState<Dayjs | null>(initialDates[0] ?? null);
  const [toDate, setToDate] = useState<Dayjs | null>(initialDates.at(-1) ?? null);

  const handleRangeChange = (newFromDate: Dayjs | null, newToDate: Dayjs | null) => {
    setFromDate(newFromDate);
    setToDate(newToDate);
    setSelectedDates(limitDates(getDateRange(newFromDate, newToDate), maxDates));
  };

  const exceedsLimit =
    maxDates !== undefined && getDateRange(fromDate, toDate).length > maxDates;

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <MuiDatePicker
        label="Desde"
        format="DD/MM/YYYY"
        value={fromDate}
        onChange={(date) => handleRangeChange(date, toDate)}
        slotProps={{ textField: { size: "small", sx: { width: 170, backgroundColor: "white" } } }}
      />
      <MuiDatePicker
        label="Hasta"
        format="DD/MM/YYYY"
        value={toDate}
        minDate={fromDate?.isValid() ? fromDate : undefined}
        maxDate={
          maxDates !== undefined && isUsableDate(fromDate)
            ? fromDate.add(maxDates - 1, "day")
            : undefined
        }
        onChange={(date) => handleRangeChange(fromDate, date)}
        slotProps={{ textField: { size: "small", sx: { width: 170, backgroundColor: "white" } } }}
      />
      <Button
        variant="contained"
        color="warning"
        size="small"
        onClick={() => handleRangeChange(null, null)}
        sx={{ textTransform: "none" }}
      >
        Reiniciar
      </Button>
      {exceedsLimit && (
        <p role="alert" className="w-full text-center text-sm text-red-700">
          El rango no puede superar {maxDates} días.
        </p>
      )}
    </div>
  );
}
