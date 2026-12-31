"use client";

// Libraries
import { useState } from "react";
import { Dayjs } from "dayjs";

// Components
import { Chip, IconButton, Tooltip } from "@mui/material";
import { ArrowDownward, ArrowUpward } from "@mui/icons-material";

type SelectedDatesListProps = {
  title: string;
  dates: Dayjs[];
  onRemoveDate: (date: Dayjs) => void;
};

export default function SelectedDatesList({
  title,
  dates,
  onRemoveDate,
}: SelectedDatesListProps) {
  const [isDescending, setIsDescending] = useState<boolean>(true);

  const sortedDates = [...dates].sort((a, b) =>
    isDescending ? b.valueOf() - a.valueOf() : a.valueOf() - b.valueOf()
  );
  const sortLabel = isDescending ? "Ordenar ascendente" : "Ordenar descendente";

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center gap-1">
        <span className="text-style-p-small font-semibold">{title}</span>
        <Tooltip title={sortLabel}>
          <IconButton
            size="small"
            aria-label={sortLabel}
            onClick={() => setIsDescending((previous) => !previous)}
          >
            {isDescending ? (
              <ArrowDownward fontSize="small" />
            ) : (
              <ArrowUpward fontSize="small" />
            )}
          </IconButton>
        </Tooltip>
      </div>

      {sortedDates.length === 0 ? (
        <span className="text-style-p-small text-gray-500">Sin fechas seleccionadas</span>
      ) : (
        <ul className="flex max-h-48 flex-col gap-1 overflow-y-auto px-2">
          {sortedDates.map((date) => (
            <li key={date.format("YYYY-MM-DD")}>
              <Chip
                label={date.format("DD-MM-YY")}
                variant="outlined"
                onDelete={() => onRemoveDate(date)}
                sx={{ backgroundColor: "white" }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
