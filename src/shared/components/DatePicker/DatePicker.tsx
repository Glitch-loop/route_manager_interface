"use client";

// Libraries
import { Dispatch, SetStateAction, useState } from "react";
import { Dayjs } from "dayjs";
import "dayjs/locale/es";

// Components
import { Tab, Tabs } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import ByDayPicker from "@/shared/components/DatePicker/components/ByDayPicker";
import DateRangePicker from "@/shared/components/DatePicker/components/DateRangePicker";
import SpecificDaysPicker from "@/shared/components/DatePicker/components/SpecificDaysPicker";

// Types
import type { DateSelectionType } from "@/shared/components/DatePicker/types/DateSelectionType";

type DatePickerProps = {
  selectionType: DateSelectionType; // Initial tab
  selectedDates: Dayjs[];
  setSelectedDates: Dispatch<SetStateAction<Dayjs[]>>;
  daysToContemplate?: number;
  maxDates?: number; // Unlimited when omitted
};

export default function DatePicker({
  selectionType,
  selectedDates,
  setSelectedDates,
  daysToContemplate = 0,
  maxDates,
}: DatePickerProps) {
  const [currentType, setCurrentType] = useState<DateSelectionType>(selectionType);

  const handleTypeChange = (newType: DateSelectionType) => {
    setCurrentType(newType);
    setSelectedDates([]);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <div className="flex w-fit flex-col items-center gap-3 rounded-lg bg-system-primary-background p-3">
        <Tabs
          value={currentType}
          onChange={(_, newType: DateSelectionType) => handleTypeChange(newType)}
        >
          <Tab value="specific_days" label="Días específicos" sx={{ textTransform: "none" }} />
          <Tab value="date_range" label="Rango de fechas" sx={{ textTransform: "none" }} />
          <Tab value="by_day" label="Por día" sx={{ textTransform: "none" }} />
        </Tabs>

        {maxDates !== undefined && (
          <span className="text-style-p-small text-gray-500">Máximo {maxDates} fechas</span>
        )}

        {currentType === "specific_days" && (
          <SpecificDaysPicker
            selectedDates={selectedDates}
            setSelectedDates={setSelectedDates}
            maxDates={maxDates}
          />
        )}
        {currentType === "date_range" && (
          <DateRangePicker
            selectedDates={selectedDates}
            setSelectedDates={setSelectedDates}
            maxDates={maxDates}
          />
        )}
        {currentType === "by_day" && (
          <ByDayPicker
            selectedDates={selectedDates}
            setSelectedDates={setSelectedDates}
            daysToContemplate={daysToContemplate}
            maxDates={maxDates}
          />
        )}
      </div>
    </LocalizationProvider>
  );
}
