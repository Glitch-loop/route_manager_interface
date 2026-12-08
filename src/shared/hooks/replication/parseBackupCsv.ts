import Papa from "papaparse";

export type BackupRow = {
  phase_order: number;
  phase_name: string;
  entity_name: string;
  row_order: number;
  record_id: string;
  is_synced: number | null;
  is_deleted: number | null;
  updated_at: string | null;
  payload: unknown;
};

const columns = [
  "phase_order", "phase_name", "entity_name", "row_order", "record_id",
  "is_synced", "is_deleted", "updated_at", "payload",
] as const;

export function parseBackupCsv(csvText: string): BackupRow[] {
  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    delimiter: ",",
    skipEmptyLines: "greedy",
  });

  if (result.errors.length > 0) {
    throw new Error(`Invalid backup CSV: ${result.errors[0].message}`);
  }
  if (result.meta.renamedHeaders && Object.keys(result.meta.renamedHeaders).length > 0) {
    throw new Error("Invalid backup CSV: duplicate column names.");
  }
  const missingColumns = columns.filter((column) => !result.meta.fields?.includes(column));
  if (missingColumns.length > 0) {
    throw new Error(`Invalid backup CSV: missing columns ${missingColumns.join(", ")}.`);
  }
  if (result.data.length === 0) {
    throw new Error("Invalid backup CSV: no rows found.");
  }

  return result.data.map((row, index) => {
    const rowNumber = index + 2;
    const requiredString = (column: string): string => {
      const value = row[column];
      if (value === undefined || value.trim() === "") {
        throw new Error(`Invalid backup CSV row ${rowNumber}: ${column} is required.`);
      }
      return value;
    };
    const integer = (column: string): number | null => {
      const value = row[column]?.trim();
      if (!value) return null;
      if (!/^-?\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
        throw new Error(`Invalid backup CSV row ${rowNumber}: ${column} must be an integer.`);
      }
      return Number(value);
    };
    const requiredInteger = (column: string): number => {
      const value = integer(column);
      if (value === null) {
        throw new Error(`Invalid backup CSV row ${rowNumber}: ${column} is required.`);
      }
      return value;
    };

    let payload: unknown;
    try {
      payload = JSON.parse(requiredString("payload"));
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid backup CSV row ${rowNumber}: invalid payload JSON: ${message}`);
    }
    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
      throw new Error(`Invalid backup CSV row ${rowNumber}: payload must be a JSON object.`);
    }

    return {
      phase_order: requiredInteger("phase_order"),
      phase_name: requiredString("phase_name"),
      entity_name: requiredString("entity_name"),
      row_order: requiredInteger("row_order"),
      record_id: requiredString("record_id"),
      is_synced: integer("is_synced"),
      is_deleted: integer("is_deleted"),
      updated_at: row.updated_at || null,
      payload,
    };
  });
}
