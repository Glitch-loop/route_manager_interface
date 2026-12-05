import { useCallback, useMemo, useRef, useState } from "react";
import { listRouteTransactions } from "@/shared/actions/transactionActions";
import { RouteTransactionDTO } from "@/shared/dtos/RouteTransactionDTO";
import { BackendMetadataResponseInterface } from "@/infrastructure/interfaces/BackendResponseInterface";

export default function useTransactions() {
  const [transactions, setTransactions] = useState<RouteTransactionDTO[]>([]);
  const [meta, setMeta] = useState<BackendMetadataResponseInterface | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const transactionsMap = useMemo(() => {
    const map = new Map<string, RouteTransactionDTO>();
    transactions.forEach((transaction) => map.set(transaction.id_route_transaction, transaction));
    return map;
  }, [transactions]);

  const fetchTransactions = useCallback(async (
    options?: Parameters<typeof listRouteTransactions>[0]
  ): Promise<void> => {
    const currentRequest = ++requestId.current;
    setIsLoading(true);
    setError(null);

    try {
      const response = await listRouteTransactions(options);
      if (currentRequest === requestId.current) {
        setTransactions(response.data);
        setMeta(response.meta);
      }
    } catch (err: unknown) {
      if (currentRequest === requestId.current) {
        console.error("Error fetching transactions:", err);
        setError("Error fetching transactions");
      }
    } finally {
      if (currentRequest === requestId.current) {
        setIsLoading(false);
      }
    }
  }, []);


  return { transactions, transactionsMap, meta, isLoading, error, fetchTransactions };
}