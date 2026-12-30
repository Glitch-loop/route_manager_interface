// Dtos
import { RouteDayLocationDTO } from "@/shared/dtos/RouteDayLocationDTO";
import { RouteTransactionDTO } from "@/shared/dtos/RouteTransactionDTO";
import { DAY_OPERATIONS_ENUM } from "@/shared/enums/dayOperationsEnum";


/**
 * Calculates the total sales of a store based on its transactions.
 * 
 * Note: 
 * 
 * From the transactions only those descriptions with type `sales` will be
 * taking account for the operation.
 * 
 * @param storeId - ID of the store to calculate the total sale.
 * @param routeTransactionsMap - Map with the transaction by store: Map<id_store, transactions of stores>
 * @returns Total sales amount or 0 if no transactions
 */
export function calculateStoreTotalSales(
  storeId: string,
  routeTransactionsMap: Map<string, RouteTransactionDTO[]>
): number {
  const transactions = routeTransactionsMap.get(storeId);
  if (!transactions || transactions.length === 0) {
    return 0;
  }

  let total = 0;
  for (const transaction of transactions) {
    if (transaction.state === 1) {
      for (const description of transaction.transaction_description) {
        // Only count sales operations
        if (
          description.id_transaction_operation_type === DAY_OPERATIONS_ENUM.sales
        ) {
          total += description.price_at_moment * description.quantity;
        }
      }
    }
  }
  return total;
};

export function calculateTotalStoreOfTransactionDescriptionConcept(
  storeId: string,
  transactionDescriptionOperation: DAY_OPERATIONS_ENUM,
  routeTransactionsMap: Map<string, RouteTransactionDTO[]>,
  includeCancelled: boolean = false
) {
  let total = 0;
  const transactions = routeTransactionsMap.get(storeId);
  
  if (!transactions || transactions.length === 0) {
    return 0;
  }

  for (const transaction of transactions) {
    if (!includeCancelled)
      if (!(transaction.state === 1)) continue;

    for (const description of transaction.transaction_description) {
      // Only count sales operations
      if (
        description.id_transaction_operation_type === transactionDescriptionOperation
      ) {
        total += description.price_at_moment * description.quantity;
      }
    }
  }
  return total;
}

export function calculateTotalAmountOfTransactionDescriptionFromTransaction(
  transactionDescriptionOperation: DAY_OPERATIONS_ENUM,
  routeTransaction: RouteTransactionDTO
):number {
  let total: number = 0;
  const { transaction_description } = routeTransaction;

  for (const desc of transaction_description) {
    const { price_at_moment, quantity, id_transaction_operation_type} = desc;
    if (transactionDescriptionOperation === id_transaction_operation_type) {
      total += price_at_moment * quantity
    } 
  }

  return total
}

/**
 * Calculates the grat total sales of a store based on its transactions.
 * `Great total` means the addition of the sum of the sales for each store.
 * 
 * 
 * Note: 
 * 
 * From the transactions only those descriptions with type `sales` will be
 * taking account for the operation.
 * 
 * @param storeId - ID of the store to calculate the total sale.
 * @param routeTransactionsMap - Map with the transaction by store: Map<id_store, transactions of stores>
 * @returns Total sales amount or 0 if no transactions
 */
export function calculateStoresGreatTotalSales(
  // deleteModeActive: boolean,
  // selectedStores: Set<string>,
  storesToAttend: RouteDayLocationDTO[],
  routeTransactionsMap: Map<string, RouteTransactionDTO[]>
): number {
  return storesToAttend.reduce((total, store) => {
    return total + calculateStoreTotalSales(store.id_location, routeTransactionsMap);
  }, 0);
};

export function calculateChange(total:number, received:number){
  let difference:number = 0;
  if (total < 0) {
    /*
      It means that the vendor has to give money to the client, this probably
      becuase of a product devolution.
    */
    if (total + received < 0) {
      difference = 0;
    } else {
      difference = (total + received);
    }
  } else {
    /* Do nothing; It is a normal selling (vendor has to receive money)*/
    if (total - received < 0) {
      difference = (total - received) * -1;
    } else {
      difference = 0;
    }
  }
  return difference;
}
