


export default function useReplicate() {
  const replicateWorkDayShift = () => {

  }


  const executePhase1 = async():Promise<boolean> => {
    try {
      // Workdays 
      const pendingWorkDays = await this.syncWorkdayInfoRepo.listPendingWorkdayInformationToSync();
      console.log(`Pending starting work days to sync: ${pendingWorkDays.length}`);

      if (pendingWorkDays.length > 0) {
        const startWorkDays = pendingWorkDays
          .filter((workDay) => { return workDay.finish_date === null && workDay.final_petty_cash === null; });
        await this.serverWorkdayRepo.upsertWorkdayInformations(startWorkDays);
        await this.syncWorkdayInfoRepo.markWorkdayInformationAsSynced(startWorkDays.map(w => w.id_work_day));
      }

      // Stores
      const pendingStores = await this.syncStoreRepo.listPendingStoreToSync();
      const storesToSync = pendingStores.map((store) => this.mapperLocalServerModel.toServerModel(store));
      console.log(`Pending stores to sync: ${pendingStores.length}`);

      if (pendingStores.length > 0) {
        console.log("PENDING STORES TO BE SYNCED")
        console.log(storesToSync)
        await this.serverStoreRepo.upsertStores(storesToSync);
        await this.syncStoreRepo.markStoreAsSynced(pendingStores.map(s => s.id_store));
      }

      console.log("Phase 1 finishing: ", true)
      return true;
    } catch (error) {
      console.error("Phase 1 error: ", error);
      return false;
      // Do not mark as synced on failure; let future session retry
    }
  }

  const  executePhase2 = async (currnetWorkDay: WorkDayInformation): Promise<boolean> => { 
    try {
      const pendingRouteTx = await this.syncRouteTxRepo.listPendingRouteTransactionToSync();
      const pendingInvOps = await this.syncInventoryOpRepo.listPendingInventoryOperationToSync();

      console.log(`Pending route transactions to sync: ${pendingRouteTx.length}`);
      console.log(`Pending inventory operations to sync: ${pendingInvOps.length}`);

      type PendingOperation =
        | { type: "route-transaction"; date: string; data: RouteTransactionLocalModel }
        | { type: "inventory-operation"; date: string; data: InventoryOperationLocalModel };

      const operationsToSyncFIFO: PendingOperation[] = [
        ...pendingRouteTx.map((routeTransaction) => ({
          type: "route-transaction" as const,
          date: routeTransaction.date,
          data: routeTransaction,
        })),
        ...pendingInvOps.map((inventoryOperation) => ({
          type: "inventory-operation" as const,
          date: inventoryOperation.date,
          data: inventoryOperation,
        })),
      ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      for (const operation of operationsToSyncFIFO) {
        if (operation.type === "route-transaction") {
          const routeTransactionToSync = this.mapperLocalServerModel.toServerModel(operation.data) as RouteTransactionServerModel;
          await this.serverRouteTxRepo.upsertRouteTransactions([routeTransactionToSync]);
          await this.syncRouteTxRepo.markRouteTransactionsAsSynced([operation.data]);
          continue;
        }

        const inventoryOperationToSync = {
          ...this.mapperLocalServerModel.toServerModel(operation.data),
          id_user: currnetWorkDay.id_user,
        } as InventoryOperationServerModel;

        await this.serverInventoryRepo.upsertInventoryOperations([inventoryOperationToSync]);
        await this.syncInventoryOpRepo.markInventoryOperationsAsSynced([operation.data.id_inventory_operation]);
      }

      return true;
    } catch (error) {
      console.error("Phase 2 error: ", error);
      return false;
    }
  }
  
  const executePhase3 = async (currnetWorkDay: WorkDayInformation): Promise<boolean> => { 
    try {
      const pendingDayOperations = await this.syncDayOperationRepo.listPendingDayOperationToSync();

      const dayOperationsToSync = pendingDayOperations.map((operation) => this.mapperLocalServerModel.toServerModel(operation));

      console.log(`Pending day operations to sync: ${pendingDayOperations.length}`);

      if (pendingDayOperations.length > 0) {
        if(currnetWorkDay === undefined) throw new Error("It doesn't exist a workday for replicate the information");
        await this.serverDayOperationRepo.upsertDayOperations(currnetWorkDay.id_work_day, dayOperationsToSync);
        await this.syncDayOperationRepo.markDayOperationAsSynced(pendingDayOperations.map(o => o.id_day_operation));
      }

      return true;
    } catch (error) {
      console.error("Phase 3 error: ", error);
      return false;
    }
  }

  const executePhase4 = async():Promise<boolean> => {
    try {
      const pendingWorkDays = await this.syncWorkdayInfoRepo.listPendingWorkdayInformationToSync();
      
      console.log(`Pending finishing work days to sync: ${pendingWorkDays.length}`);

      if (pendingWorkDays.length > 0) {
        const endWorkDays = pendingWorkDays
          .filter((workDay) => { return workDay.finish_date !== null && workDay.final_petty_cash !== null; });
        await this.serverWorkdayRepo.upsertWorkdayInformations(endWorkDays);
        console.log("End work days: ", endWorkDays.map(w => w.id_work_day))
        await this.syncWorkdayInfoRepo.markWorkdayInformationAsSynced(endWorkDays.map(w => w.id_work_day));
      }

      return true;

    } catch (error) {
      console.error("Phase 4 error: ", error);
      return false;
      // Do not mark as synced on failure; let future session retry
    }
  }

  return {
    replicateWorkDayShift
  }
}