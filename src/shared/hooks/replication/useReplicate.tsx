
// Actions
import { upsertStores } from "@/shared/actions/locationActions";
import { upsertRouteTransactions } from "@/shared/actions/transactionActions";
import { isStoreServerModel } from "@/shared/guards/server-models/isStoreServerModel";
import { upsertInventoryOperations } from "@/shared/actions/inventoryOperationActions";
import { upsertDayOperations, upsertWorkdayInformations } from "@/shared/actions/workShiftActions";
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
  const replicateWorkDayShift = async (csvText: string) => {
    const rowsToReplicate = parseBackupCsv(csvText); 
    let idWorkDay:string|null = null;
    console.log("rowsToReplicate: ", rowsToReplicate)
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

    console.log("Work day: ", workDayInformationToReplicate.length)
    console.log("Stores to replicate: ", storesToReplicate.length)
    console.log("Transacions to replicate: ", transactionToReplicate.length)
    console.log("Inventory op to replicate: ", inventoryOperationToReplicate.length)
    console.log("day op to replicate: ", dayOperationToReplicate.length)
    console.log("Work day: ", workDayInformationToReplicate.length)
    

    // Syncing for start workday
    if (workDayInformationToReplicate.length > 0) {
      workDayInformationToReplicate.forEach((workDayInfo) => {
        idWorkDay = workDayInfo.id_work_day;
      });
      await upsertWorkdayInformations(workDayInformationToReplicate);
    }

    if (storesToReplicate.length > 0) await upsertStores(storesToReplicate);
    if (transactionToReplicate.length > 0) await upsertRouteTransactions(transactionToReplicate);
    if (inventoryOperationToReplicate.length > 0) await upsertInventoryOperations(inventoryOperationToReplicate);
    if (dayOperationToReplicate.length > 0 && idWorkDay !== null) await upsertDayOperations(workDayInformationToReplicate[workDayInformationToReplicate.length - 1].id_work_day, dayOperationToReplicate);


    // Syncing for end workday
    if (workDayInformationToReplicate.length > 0) {
      workDayInformationToReplicate.forEach((workDayInfo) => {
        idWorkDay = workDayInfo.id_work_day;
      });
      await upsertWorkdayInformations(workDayInformationToReplicate);
    }


  }


  return {
    replicateWorkDayShift
  }
}