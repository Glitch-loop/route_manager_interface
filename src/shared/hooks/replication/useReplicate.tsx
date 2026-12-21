
// Actions
import { upsertStores } from "@/shared/actions/locationActions";
import { upsertRouteTransactions } from "@/shared/actions/transactionActions";
import { upsertInventoryOperations } from "@/shared/actions/inventoryOperationActions";
import { upsertDayOperations, upsertWorkdayInformations } from "@/shared/actions/workShiftActions";

// Guards
import { isStoreServerModel } from "@/shared/guards/server-models/isStoreServerModel";
import { isDayOperationServerModel } from "@/shared/guards/server-models/isDayOperationServerModel";
import { isRouteTransactionServerModel } from "@/shared/guards/server-models/isRouteTransactionServerModel";
import { isWorkDayInformationServerModel } from "@/shared/guards/server-models/isWorkDayInformationServerModel";
import { isInventoryOperationServerModel } from "@/shared/guards/server-models/isInventoryOperationServerModel";

// Models
import StoreServerModel from "@/shared/models/server-models/StoreServerModel";
import DayOperationServerModel from "@/shared/models/server-models/DayOperationServerModel";
import RouteTransactionServerModel from "@/shared/models/server-models/RouteTransactionServerModel";
import InventoryOperationServerModel from "@/shared/models/server-models/InventoryOperationServerModel";
import WorkDayInformationServerModel from "@/shared/models/server-models/WorkdayInformationServerModel";

// Utils
import { parseBackupCsv } from "./parseBackupCsv";

export default function useReplicate() {
  const replicateWorkDayShift = async (
    csvText: string, 
    onNotifyParent: (message: string, type:"info"|"error") => void 
      = () => {}
  ) => {
    const rowsToReplicate = parseBackupCsv(csvText); 
    let idWorkDay:string|null = null;
    let hasSynchronizationErrors = false;
    
    const storesToReplicate: StoreServerModel[] = []; 
    const dayOperationToReplicate: DayOperationServerModel[] = []; 
    const transactionToReplicate: RouteTransactionServerModel[] = []; 
    const workDayInformationToReplicate: WorkDayInformationServerModel[] = []; 
    const inventoryOperationToReplicate: InventoryOperationServerModel[] = []; 
      
    rowsToReplicate.forEach((row) => {
      const { payload } = row;
      if (isStoreServerModel(payload)) storesToReplicate.push(payload);
      else if (isDayOperationServerModel(payload)) dayOperationToReplicate.push(payload);
      else if (isWorkDayInformationServerModel(payload)) workDayInformationToReplicate.push(payload);
      else if (isRouteTransactionServerModel(payload)) transactionToReplicate.push(payload);
      else if (isInventoryOperationServerModel(payload)) inventoryOperationToReplicate.push(payload);
    });
    
    onNotifyParent(`
      Registros a sincronizar
      - Dias de trabajo: ${workDayInformationToReplicate.length}
      - Tiendas: ${storesToReplicate.length}
      - Transacciones: ${transactionToReplicate.length}
      - Operaciones de inventario: ${inventoryOperationToReplicate.length}
      - Operaciones de dia: ${dayOperationToReplicate.length}
    `, "info")

    // Syncing for start workday
    if (workDayInformationToReplicate.length > 0) {
      workDayInformationToReplicate.forEach((workDayInfo) => {
        idWorkDay = workDayInfo.id_work_day;
      });
      try {
        onNotifyParent("Sincronizando días de trabajo (en caso de crear inventario).", "info");
        await upsertWorkdayInformations(workDayInformationToReplicate, true);
      } catch (error) {
        hasSynchronizationErrors = true;
        console.error("Error al sincronizar el inicio del día de trabajo.", error);
        onNotifyParent("Ha ocurrido un error durante la creación (si es necesario) del día de trabajo.", "error");
      }
    }
    console.log("Ensuring workday exist")
    

    if (storesToReplicate.length > 0) { 
      try {
        onNotifyParent(`Sincronizando tiendas (${storesToReplicate.length}).`, "info");
        await upsertStores(storesToReplicate);
      } catch (error) {
        hasSynchronizationErrors = true;
        console.error("Error al sincronizar tiendas.", error);
        onNotifyParent("Ha ocurrido un error al sincronizar tiendas.", "error");
      }
    }
    console.log("Finishing updating locations")
    
    if (transactionToReplicate.length > 0) { 
      try {
        onNotifyParent(`Sincronizando transacciones (${transactionToReplicate.length}).`, "info");
        await upsertRouteTransactions(transactionToReplicate);
      } catch (error) {
        hasSynchronizationErrors = true;
        console.error("Error al sincronizar transacciones.", error);
        onNotifyParent("Ha ocurrido un error al sincronizar transacciones.", "error");
      }
    }
    console.log("Finishing updating transactions")
    
    
    if (inventoryOperationToReplicate.length > 0) {
      try {
        onNotifyParent(`Sincronizando operaciones de inventario (${inventoryOperationToReplicate.length}).`, "info");
        await upsertInventoryOperations(inventoryOperationToReplicate);
      } catch (error) {
        hasSynchronizationErrors = true;
        console.error("Error al sincronizar operaciones de inventario.", error);
        onNotifyParent("Ha ocurrido un error al sincronizar operaciones de inventario.", "error");
      }
    }
    console.log("Finishing updating inv op")

    if (dayOperationToReplicate.length > 0 && idWorkDay !== null){ 
      try {
        onNotifyParent(`Sincronizando operaciones de día de trabajo (${dayOperationToReplicate.length}).`, "info");
        await upsertDayOperations(workDayInformationToReplicate[workDayInformationToReplicate.length - 1].id_work_day, dayOperationToReplicate);
      } catch (error) {
        hasSynchronizationErrors = true;
        console.error("Error al sincronizar operaciones de día de trabajo.", error);
        onNotifyParent("Ha ocurrido un error al sincronizar operaciones de día de trabajo.", "error");
      }
    }
    console.log("Finishing updating day op")


    // Syncing for end workday
    if (workDayInformationToReplicate.length > 0) {
      workDayInformationToReplicate.forEach((workDayInfo) => {
        idWorkDay = workDayInfo.id_work_day;
      });
      try {
        onNotifyParent("Sincronizando días de trabajo (en caso de finalizar inventario).", "info");
        await upsertWorkdayInformations(workDayInformationToReplicate, false);
      } catch (error) {
        hasSynchronizationErrors = true;
        console.error("Error al sincronizar el cierre del día de trabajo.", error);
        onNotifyParent("Ha ocurrido un error durante la finalización del día de trabajo.", "error");
      }
    }
    console.log("Finishing work day")
    if (hasSynchronizationErrors) {
      throw new Error("No se pudieron sincronizar todos los conceptos del archivo.");
    }
  }

  return {
    replicateWorkDayShift
  }
}