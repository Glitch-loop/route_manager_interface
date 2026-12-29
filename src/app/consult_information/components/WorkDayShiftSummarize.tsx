import { DayOperationDTO } from "@/shared/dtos/DayOperationDTO";
import { RouteTransactionDTO } from "@/shared/dtos/RouteTransactionDTO";
import { WorkDayInformationDTO } from "@/shared/dtos/WorkdayInformationDTO";
import { DAY_OPERATIONS_ENUM } from "@/shared/enums/dayOperationsEnum";
import { TRANSACTION_STATUS_ENUM } from "@/shared/enums/routeStatusEnum";
import { differenceBetweenDatesWithFormat } from "@/shared/utils/date/utils";
import { calculateTotalAmountOfTransactionDescriptionFromTransaction } from "@/shared/utils/transactions/utils";
import dayjs from "dayjs";

type WorkDayShiftSummarizeProps = {
  workDayShift: WorkDayInformationDTO;
  workDayOperation: DayOperationDTO[];
  workDayTransactions: RouteTransactionDTO[];
};

export default function WorkDayShiftSummarize({
  workDayShift,
  workDayOperation,
  workDayTransactions,
}: WorkDayShiftSummarizeProps) {
  const { final_petty_cash } = workDayShift;
  const operations = workDayOperation.filter((operation) => operation.id_work_day === workDayShift.id_work_day);
  const transactions = workDayTransactions.filter(
    (transaction) => transaction.id_work_day === workDayShift.id_work_day && transaction.state === TRANSACTION_STATUS_ENUM.ACTIVE
  );

  const plannedLocations = new Set(
    operations
      .filter((operation) => operation.id_operation_type === DAY_OPERATIONS_ENUM.route_client_attention && operation.id_location !== null)
      .map((operation) => operation.id_location)
  );
  const visitedLocations = new Set(
    operations
      .filter((operation) => operation.id_operation_type === DAY_OPERATIONS_ENUM.client_visited && operation.id_location !== null && plannedLocations.has(operation.id_location))
      .map((operation) => operation.id_location)
  );
  const sellingLocations = new Set(
    transactions
      .filter((transaction) => transaction.transaction_description.some(
        (description) => description.id_transaction_operation_type === DAY_OPERATIONS_ENUM.sales
      ))
      .map((transaction) => transaction.id_location)
  );
  const plannedSellingLocations = [...sellingLocations].filter((location) => plannedLocations.has(location));
  const prospectCount = operations.filter((operation) => operation.id_operation_type === DAY_OPERATIONS_ENUM.prospect_registration).length;
  const confirmedCount = operations.filter((operation) => operation.id_operation_type === DAY_OPERATIONS_ENUM.new_client_confirmation).length;
  const totalSales = transactions.reduce(
    (total, transaction) => total + calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.sales, transaction),
    0
  );
  const totalReturns = transactions.reduce(
    (total, transaction) => total + calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.product_devolution, transaction),
    0
  );
  const totalRepositions = transactions.reduce(
    (total, transaction) => total + calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.product_reposition, transaction),
    0
  );

  const percentage = (count: number) => plannedLocations.size === 0
    ? "—"
    : `${Math.round((count / plannedLocations.size) * 100)}%`;

  const { minDate, maxDate } = operations.reduce<{ minDate: number | null; maxDate: number | null }>(
    (range, operation) => {
      const timestamp = dayjs(operation.created_at).valueOf();
      if (!Number.isFinite(timestamp)) {
        console.warn("Fecha de operación inválida:", operation.created_at);
        return range;
      }
      return {
        minDate: range.minDate === null ? timestamp : Math.min(range.minDate, timestamp),
        maxDate: range.maxDate === null ? timestamp : Math.max(range.maxDate, timestamp),
      };
    },
    { minDate: null, maxDate: null }
  );


  return (
    <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
      <div>
        <p className="text-lg font-bold">{visitedLocations.size} / {plannedLocations.size} · {percentage(visitedLocations.size)}</p>
        <p className="text-sm">Clientes planificados visitados</p>
      </div>
      <div>
        <p className="text-lg font-bold">{plannedSellingLocations.length} / {plannedLocations.size} · {percentage(plannedSellingLocations.length)}</p>
        <p className="text-sm">Clientes planificados con venta</p>
      </div>
      <div>
        <p className="text-lg font-bold">{sellingLocations.size}</p>
        <p className="text-sm">Clientes con ventas</p>
      </div>
      <div>
        <p className="text-lg font-bold">{prospectCount}</p>
        <p className="text-sm">Prospectos registrados</p>
      </div>
      <div>
        <p className="text-lg font-bold">{confirmedCount}</p>
        <p className="text-sm">Clientes confirmados</p>
      </div>
      <div>
        <p className="text-lg font-bold">${(totalSales + totalRepositions - totalReturns).toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        <p className="text-sm">Total dinero a traer en efectivo</p>
      </div>
      {final_petty_cash !== null &&
        <div>
          <p className="text-lg font-bold">${(final_petty_cash).toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          <p className="text-sm">Dinero recibido (efectivo)</p>
        </div>
      }
      <div>
        <p className="text-lg font-bold">${totalSales.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        <p className="text-sm">Total de ventas</p>
      </div>
      <div>
        <p className="text-lg font-bold">${totalRepositions.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        <p className="text-sm">Total de reposiciones</p>
      </div>
      <div>
        <p className="text-lg font-bold">${totalReturns.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        <p className="text-sm">Total de devoluciones</p>
      </div>
      { minDate && maxDate &&
        <div>
          <p className="text-lg font-bold">{differenceBetweenDatesWithFormat(dayjs(minDate).toISOString(), dayjs(maxDate).toISOString())} Hrs</p>
          <p className="text-sm">Duración de ruta</p>
        </div>
      }
      { minDate &&
        <div>
          <p className="text-lg font-bold">{dayjs(minDate).format('hh:mm:ss A')}</p>
          <p className="text-sm">Primera operación</p>
        </div>
      }
      { maxDate &&
        <div>
          <p className="text-lg font-bold">{dayjs(maxDate).format('hh:mm:ss A')}</p>
          <p className="text-sm">Última operación</p>
        </div>
      }

    </div>
  );
}
