// Dtos
import { RouteDayLocationDTO } from "@/shared/dtos/RouteDayLocationDTO";
import { RouteTransactionDTO } from "@/shared/dtos/RouteTransactionDTO";
import { DAY_OPERATIONS_ENUM } from "@/shared/enums/dayOperationsEnum";


/**
 * Sums sales descriptions (`price_at_moment * quantity`) for a store's active
 * transactions (`state === 1`).
 *
 * @param storeId - Store/location ID used as the map key.
 * @param routeTransactionsMap - Transactions grouped by store/location ID.
 * @returns The sales total, or zero when no matching descriptions are found.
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

/**
 * Sums descriptions of the requested operation type for a store.
 *
 * @param storeId - Store/location ID used as the map key.
 * @param transactionDescriptionOperation - Operation type to include.
 * @param routeTransactionsMap - Transactions grouped by store/location ID.
 * @param includeCancelled - Include transactions whose state is not `1`;
 * defaults to `false`.
 * @returns The sum of `price_at_moment * quantity`, or zero if none match.
 */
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

/**
 * Sums `price_at_moment * quantity` for descriptions of the requested type in
 * one transaction. The transaction's state is not checked.
 *
 * @param transactionDescriptionOperation - Operation type to include.
 * @param routeTransaction - Transaction whose descriptions are examined.
 * @returns The matching total, or zero if no descriptions match.
 */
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
 * Sums active sales totals for each supplied route-day location.
 *
 * Each location entry is counted independently, including duplicate location
 * IDs. Only sales descriptions in transactions with `state === 1` are included.
 *
 * @param storesToAttend - Route-day locations to include.
 * @param routeTransactionsMap - Transactions grouped by location ID.
 * @returns The combined sales total, or zero for an empty list.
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

/**
 * Calculates non-negative change from a total and amount received.
 *
 * For finite inputs and a non-negative total this is `max(received - total, 0)`.
 * For a negative total it is `max(total + received, 0)`; a negative total alone
 * does not produce a refund amount.
 *
 * @param total - Transaction total, which may be negative.
 * @param received - Amount received.
 * @returns The calculated change, or zero when the relevant difference is negative.
 */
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
