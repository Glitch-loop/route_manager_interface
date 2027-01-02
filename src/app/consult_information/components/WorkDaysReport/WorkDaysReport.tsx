"use client";

// Libraries
import { useState } from "react";
import { Dayjs } from "dayjs";

// Components
import { Autocomplete, Button, Chip, TextField } from "@mui/material";
import DatePicker from "@/shared/components/DatePicker/DatePicker";

// Hooks
import { useUsers } from "@/shared/hooks/users/useUsers";

// Types
import type { UserDTO } from "@/shared/dtos/UserDTO";
import type { ReportParameters } from "@/app/consult_information/components/WorkDaysReport/types/ReportParameters";

const maxReportDays = 15;

type WorkDaysReportProps = {
  onGeneratePerformanceReport?: (parameters: ReportParameters) => void;
  onGenerateLogbooks?: (parameters: ReportParameters) => void;
};

export default function WorkDaysReport({
  onGeneratePerformanceReport,
  onGenerateLogbooks,
}: WorkDaysReportProps) {
  const { users, isLoading, error, fetchUsers } = useUsers();
  const [selectedVendors, setSelectedVendors] = useState<UserDTO[]>([]);
  const [selectedDates, setSelectedDates] = useState<Dayjs[]>([]);

  const canGenerate = selectedVendors.length > 0 && selectedDates.length > 0;
  const parameters: ReportParameters = { vendors: selectedVendors, dates: selectedDates };

  const removeVendor = (idUser: string) => {
    setSelectedVendors((previous) => previous.filter((vendor) => vendor.id_user !== idUser));
  };

  return (
    <div className="flex h-full w-full flex-row">
      <section className="flex h-full w-1/2 min-w-[26rem] shrink-0 flex-col items-center gap-4 overflow-y-auto p-4">
        <h2 className="text-center text-xl font-bold">Generar reporte de días de trabajo</h2>

        <Autocomplete
          multiple
          disableCloseOnSelect
          className="w-72 shrink-0"
          options={users}
          loading={isLoading}
          loadingText="Cargando vendedores..."
          noOptionsText="No hay vendedores disponibles"
          value={selectedVendors}
          onChange={(_, selected) => setSelectedVendors(selected)}
          getOptionLabel={(vendor) => vendor.name}
          getOptionKey={(vendor) => vendor.id_user}
          isOptionEqualToValue={(option, value) => option.id_user === value.id_user}
          renderValue={() => null} // Selected vendors are listed below
          renderInput={(params) => <TextField {...params} label="Selecciona vendedores" />}
        />

        {error && (
          <div role="alert" className="flex items-center gap-2 text-red-700">
            <span>No se pudieron cargar los vendedores.</span>
            <Button size="small" onClick={() => fetchUsers()}>Reintentar</Button>
          </div>
        )}

        {selectedVendors.length === 0 ? (
          <p className="text-sm text-gray-500">Sin vendedores seleccionados</p>
        ) : (
          <ul aria-label="Vendedores seleccionados" className="flex max-h-40 shrink-0 flex-col gap-1 overflow-y-auto px-2">
            {selectedVendors.map((vendor) => (
              <li key={vendor.id_user}>
                <Chip
                  label={vendor.name}
                  variant="outlined"
                  onDelete={() => removeVendor(vendor.id_user)}
                  sx={{ backgroundColor: "white" }}
                />
              </li>
            ))}
          </ul>
        )}

        <h3 className="text-lg font-bold">Fecha(s) para generar el reporte</h3>
        <div className="shrink-0">
          <DatePicker
            selectionType="date_range"
            selectedDates={selectedDates}
            setSelectedDates={setSelectedDates}
            maxDates={maxReportDays}
          />
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          <Button
            variant="contained"
            disabled={!canGenerate}
            onClick={() => onGeneratePerformanceReport?.(parameters)}
          >
            Generar reporte de desempeño
          </Button>
          <Button
            variant="contained"
            disabled={!canGenerate}
            onClick={() => onGenerateLogbooks?.(parameters)}
          >
            Generar bitácoras
          </Button>
        </div>
      </section>

      <section className="flex h-full min-w-0 flex-1 flex-col gap-6 overflow-y-auto border-l-2 border-black p-4">
        <div className="flex flex-col items-center gap-2">
          <h2 className="text-xl font-bold">Reporte de KPIs</h2>
          {/* TODO: list the performance reports once they can be generated */}
          <div />
        </div>
        <div className="flex flex-col items-center gap-2">
          <h2 className="text-xl font-bold">Reporte de bitácora</h2>
          {/* TODO: list the logbook reports once they can be generated */}
          <div />
        </div>
      </section>
    </div>
  );
}
