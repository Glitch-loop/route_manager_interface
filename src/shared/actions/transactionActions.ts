'use server'

// Raw api response
import { RawTransactionApiResponse } from '@/shared/raw-api-responses/rawTransactionApiResponse';

// Dtos
import { RouteTransactionDTO } from '@/shared/dtos/RouteTransactionDTO';
import { RouteTransactionDescriptionDTO } from '@/shared/dtos/RouteTransactionDescriptionDTO';

// Infrastructure
import { apiClient } from '@/infrastructure/datasources/BackendDatasource';

// Mapper
import { rawApiResponseToDTOMapper } from '@/shared/mappers/rawApiResponseToDTOMapper';
import { BackendResponseInterface } from '@/infrastructure/interfaces/BackendResponseInterface';
import RouteTransactionServerModel from '@/shared/models/server-models/RouteTransactionServerModel';
import RouteTransactionDescriptionServerModel from '@/shared/models/server-models/RouteTransactionDescriptionServerModel';
import { ROUTE_TRANSACTION_STATE } from '@/shared/enums/RouteTransactionState';

interface RetrieveTransactionsRequest {
	id_transactions: string[]
}

interface ListTransactionsRequest {
  limit?: number;
  next_item?: string;
  cfdi?: string;
  received_amount?: string;
  transaction_status?: number[];
  fromDate?: string;
  toDate?: string;
  id_location?: string[];
  id_client?:string[];
  id_work_day?: string[];
  id_payment_method?: string[];
  id_payment_schema?: string[];
}

export async function insertRouteTransaction(route_transaction: RouteTransactionDTO, is_synced: boolean): Promise<void> { 
  /*
    Note (06-25-26)
    Vendor's app must not implement this method.
  */
  void route_transaction;
  void is_synced;
  return; 
};

export async function updateRouteTransaction(route_transaction: RouteTransactionDTO): Promise<void> {
  /*
    Note (06-25-26)
    Vendor's app must not implement this method.
  */
  void route_transaction;
  return; 
};

export async function deleteRouteTransactions(route_transactions: RouteTransactionDTO[]): Promise<void> {
  /*
    Note (06-25-26)
    Vendor's app must not implement this method.
  */
  void route_transactions;
  return; 
};

export async function listRouteTransactions(
  options?: ListTransactionsRequest
): Promise<BackendResponseInterface<RouteTransactionDTO[]>> { 
  try {
    const searchParams = new URLSearchParams();

    searchParams.set('limit', String(options?.limit ?? 100));

    if (options) {
      for (const [key, value] of Object.entries(options)) {
        if (key === 'limit' || value === undefined || (Array.isArray(value) && value.length === 0)) {
          continue;
        }
        searchParams.set(key, Array.isArray(value) ? value.join(',') : String(value));
      }
    }

    const url = `/sellings/transactions?${searchParams.toString()}`;

    const response: BackendResponseInterface<RawTransactionApiResponse[]> = await apiClient.get<RawTransactionApiResponse[]>(url);

    const routeTransactionServerModel: RawTransactionApiResponse[] = response.data;

    return {
      message: response.message,
      data: routeTransactionServerModel.map((transaction) => rawApiResponseToDTOMapper.toDTO(transaction)),
      meta: response.meta
    };

  } catch(error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to retrieve route transactions: ${message}`);
  }
};

async function listAllRouteTransactionsByStore(
  storeId: string,
  startDate: Date,
  endDate: Date,
  transactionStatus = 1,
  limit = 100,
  nextItem?: string,
): Promise<RouteTransactionDTO[]> {
  const response = await listRouteTransactions({
    transaction_status: [transactionStatus],
    id_location: [storeId],
    fromDate: startDate.toISOString(),
    toDate: endDate.toISOString(),
    limit,
    next_item: nextItem,
  });

  const currentItems = response.data.filter(
    (transaction) => transaction.id_location === storeId,
  );

  if (!response.meta?.has_next_page || !response.meta.next_item) {
    return currentItems;
  }

  const nextItems = await listAllRouteTransactionsByStore(
    storeId,
    startDate,
    endDate,
    transactionStatus,
    limit,
    response.meta.next_item,
  );

  return [...currentItems, ...nextItems];
}

async function listAllRouteTransactionsWithinDateRange(
  transactionStatus = 1,
  startDate: Date,
  endDate: Date,
  limit = 100,
  nextItem?: string,
): Promise<RouteTransactionDTO[]> {
  const response = await listRouteTransactions({
    transaction_status: [transactionStatus],
    fromDate: startDate.toISOString(),
    toDate: endDate.toISOString(),
    limit,
    next_item: nextItem,
  });

  const currentItems = response.data;

  if (!response.meta?.has_next_page || !response.meta.next_item) {
    return currentItems;
  }

  const nextItems = await listAllRouteTransactionsWithinDateRange(
    transactionStatus,
    startDate,
    endDate,
    limit,
    response.meta.next_item,
  );

  return [...currentItems, ...nextItems];
}

export async function listRouteTransactionsByStoreWithinDateRange(
  storesId: string[],
  startDate: Date,
  endDate: Date,
): Promise<Map<string, RouteTransactionDTO[]>> {
  const uniqueStoreIds = [...new Set(storesId)].filter(Boolean);

  const transactionsByStore = await Promise.all(
    uniqueStoreIds.map(async (storeId) => {
      const transactions = await listAllRouteTransactionsByStore(
        storeId,
        startDate,
        endDate,
      );

      return [storeId, transactions] as const;
    }),
  );

  return new Map<string, RouteTransactionDTO[]>(transactionsByStore);
}

export async function listRouteTransactionsWithinDateRange(
  startDate: Date,
  endDate: Date,
  transactionStatus = 1,
  limit = 100,
): Promise<RouteTransactionDTO[]> {
  return listAllRouteTransactionsWithinDateRange(
    transactionStatus,
    startDate,
    endDate,
    limit,
  );
}


export async function retrieveRouteTransactionById(id_route_transactions: string[]): Promise<RouteTransactionDTO[]> { 
  try {
    const resultRouteTransaction: RawTransactionApiResponse[] = await apiClient.post<RawTransactionApiResponse[], RetrieveTransactionsRequest>(
      '/sellings/transactions/ids',
      { id_transactions: id_route_transactions }
    );

    return resultRouteTransaction.map((transaction: RawTransactionApiResponse) => rawApiResponseToDTOMapper.toDTO(transaction));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to upsert route transactions: ${message}`);
  }
};

export async function listRouteTransactionDescriptions(): Promise<RouteTransactionDescriptionDTO[]> { 
  /*
    Note (06-25-26)
    Vendor's app must not implement this method.
  */
  return []; 
};

export async function upsertRouteTransactions(transactions: RouteTransactionServerModel[]): Promise<void> {
  if (!transactions || transactions.length === 0) return;
  try {
    for (const transaction of transactions) {
      const { state, id_transaction } = transaction;

      if (state === ROUTE_TRANSACTION_STATE.CANCELLED) { // Route transaction cancelled.
        const transactionToVerify: RouteTransactionDTO[] = await retrieveRouteTransactionById([ id_transaction ]);
        if (transactionToVerify.length === 0) { 
          /* This case represents a route transaction that has not been registered and than needs to be cancelled. */
          await apiClient.post<unknown, RouteTransactionServerModel>(
            '/sellings/transactions',
            transaction
          );
        }

        await apiClient.patch<unknown, undefined>(
          `/sellings/transactions/${id_transaction}/cancel`,
        );
      } else {
        await apiClient.post<unknown, RouteTransactionServerModel>(
          '/sellings/transactions',
          transaction
        );
      }
    }
  } catch (error: any) {
    throw new Error(`Failed to upsert route transactions: ${error.message}`);
  }
}