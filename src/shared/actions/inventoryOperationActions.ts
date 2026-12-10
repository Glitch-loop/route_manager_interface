'use server'

import { InventoryOperationDTO } from "@/shared/dtos/InventoryOperationDTO";
import { RawInventoryOperationApiResponse } from "@/shared/raw-api-responses/rawInventoryOperationApiResponse";

// Infrastructure
import { apiClient } from '@/infrastructure/datasources/BackendDatasource';

import { rawApiResponseToDTOMapper } from "@/shared/mappers/rawApiResponseToDTOMapper";
import InventoryOperationServerModel from "@/shared/models/server-models/InventoryOperationServerModel";

interface RetrieveInventoryOperationsByIdsRequestInterface {
	id_inventory_operation: string[];
}

interface ReverseInventoryOperationInterface {
	id_inventory_operation_to_reverse: string,
	reversed_by: string,
}

interface RetrieveInventoryOperationByIDRequest {
	id_inventory_operation: string[]
}


export async function retrieveInventoryOperationsByIds(id_inventory_operation: string[]): Promise<InventoryOperationDTO[]> {
	try {
		const request: RetrieveInventoryOperationsByIdsRequestInterface = {
			id_inventory_operation,
		};

		const inventoryOperationsResponse = await apiClient.post<RawInventoryOperationApiResponse[], RetrieveInventoryOperationsByIdsRequestInterface>(
			'/inventories/operations/ids',
			request
		);

		return inventoryOperationsResponse.map((inventoryOperation) => rawApiResponseToDTOMapper.toDTO(inventoryOperation));
	} catch (error: unknown) {
		const message = error instanceof Error ? error.message : String(error);
		throw new Error(`Failed to retrieve inventory operations: ${message}`);
	}

}

export async function upsertInventoryOperations(operations: InventoryOperationServerModel[]): Promise<void> {
		if (!operations || operations.length === 0) return;

		const idInventoryOperations: string[] = operations.map((op) => op.id_inventory_operation);

		try {
			const existingOperations: InventoryOperationDTO[] = await retrieveInventoryOperationsByIds(idInventoryOperations);
			const idExistingOperationsSet: Set<string> = new Set<string>(existingOperations.map((op) => op.id_inventory_operation));

			for (const operation of operations) {
				const { id_inventory_operation, state } = operation;
				
				if (!idExistingOperationsSet.has(id_inventory_operation)) {
					await apiClient.post<unknown, InventoryOperationServerModel[]>(
						'/inventories/route',
						[ operation ]
					);
				}

				if (state === 0) {
					await apiClient.post<unknown, ReverseInventoryOperationInterface>(
						'/inventories/operations/reverse',
						{
							id_inventory_operation_to_reverse: operation.id_inventory_operation,
							reversed_by: operation.id_user
						}
					);
				}
			}
		} catch (error: any) {
				throw new Error(`Failed to upsert inventory operations: ${error.message}`);
		}
}
