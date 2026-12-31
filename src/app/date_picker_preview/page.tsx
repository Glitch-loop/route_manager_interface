"use client";

import { useState } from "react";
import { Dayjs } from "dayjs";
import DatePicker from "@/shared/components/DatePicker/DatePicker";

export default function Page() {
  const [dates, setDates] = useState<Dayjs[]>([]);

  return (
    <div className="p-4">
      <DatePicker selectionType="specific_days" selectedDates={dates} setSelectedDates={setDates} />
      <pre id="result">{dates.map((date) => date.format("YYYY-MM-DD")).join(",")}</pre>
    </div>
  );
}
