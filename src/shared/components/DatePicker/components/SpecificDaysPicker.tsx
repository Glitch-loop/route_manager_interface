"use client";

// Libraries
import { Dispatch, SetStateAction } from "react";
import { Dayjs } from "dayjs";

// Components
import { DateCalendar } from "@mui/x-date-pickers/DateCalendar";
import { PickersDay, PickersDayProps } from "@mui/x-date-pickers/PickersDay";
import SelectedDatesList from "@/shared/components/DatePicker/components/SelectedDatesList";

// Utils
import { toggleDate } from "@/shared/components/DatePicker/utils/dateSelection";

type SpecificDaysPickerProps = {
  selectedDates: Dayjs[];
  setSelectedDates: Dispatch<SetStateAction<Dayjs[]>>;
  maxDates?: number;
};

type SelectableDayProps = PickersDayProps<Dayjs> & { selectedDates?: Dayjs[] };

function SelectableDay({ selectedDates = [], ...dayProps }: SelectableDayProps) {
  const isSelected =
    !dayProps.outsideCurrentMonth &&
    selectedDates.some((date) => date.isSame(dayProps.day, "day"));

  return <PickersDay {...dayProps} selected={isSelected} aria-selected={isSelected} />;
}

export default function SpecificDaysPicker({
  selectedDates,
  setSelectedDates,
  maxDates,
}: SpecificDaysPickerProps) {
  const isFull = maxDates !== undefined && selectedDates.length >= maxDates;

  const handleToggleDate = (date: Dayjs) => {
    setSelectedDates((previousDates) => toggleDate(previousDates, date));
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <DateCalendar<Dayjs>
        value={null}
        onChange={(date) => date && handleToggleDate(date)}
        shouldDisableDate={(day) =>
          isFull && !selectedDates.some((date) => date.isSame(day, "day"))
        }
        slots={{ day: SelectableDay }}
        slotProps={{ day: { selectedDates } as Partial<SelectableDayProps> }}
      />
      <SelectedDatesList
        title="Fechas seleccionadas"
        dates={selectedDates}
        onRemoveDate={handleToggleDate}
      />
    </div>
  );
}
