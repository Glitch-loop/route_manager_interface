'use server'

import { DayOperationDTO } from "@/shared/dtos/DayOperationDTO";

import { RawWorkDayOperationHistoricApiResponse } from "@/shared/raw-api-responses/rawWorkDayOperationHistoricApiResponse";

// Infrastructure
import { apiClient } from '@/infrastructure/datasources/BackendDatasource';

import { rawApiResponseToDTOMapper } from "@/shared/mappers/rawApiResponseToDTOMapper";
import { WorkDayInformationDTO } from "@/shared/dtos/WorkdayInformationDTO";
import WorkDayInformationServerModel from "@/shared/models/server-models/WorkdayInformationServerModel";
import DayOperationServerModel from "@/shared/models/server-models/DayOperationServerModel";

interface ListDayOperationsOptions {
  limit?: number;
  nextItem?: string;
  start_date_created_at?: Date | string;
  end_date_created_at?: Date | string;
  id_location?: string[];
  id_route_transaction?: string[];
  id_route_day?: string[];
  operation_type?: string[];
  id_work_day?: string[];
}

interface ListWorkDaysOptions {
  limit?: number;
  nextItem?: string;
  start_date_start_work_day?: string,  
  end_date_end_work_day?: string,
  final_pretty_cash?: number[],
  id_route_day?: string[],
  id_vendor?: string[],
  id_pay_stub?: string[]
}

interface UpsertDayOperations {
  id_work_day: string, 
  operations: DayOperationServerModel[],
}

interface FinishWorkDay {
  finish_date: string;
  final_petty_cash: number;
}

export async function listDayOpertions(options?: ListDayOperationsOptions): Promise<DayOperationDTO[]> {
  try {
    const dayOperationsResponse: RawWorkDayOperationHistoricApiResponse[] = await recursiveListDayOperations(options);
    return dayOperationsResponse.map((dayOperation) => rawApiResponseToDTOMapper.toDTO(dayOperation));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to retrieve day operations: ${message}`);
  }
}

function appendListDayOperationsFilters(searchParams: URLSearchParams, options?: ListDayOperationsOptions): void {
  if (!options) {
    return;
  }

  if (options.start_date_created_at) {
    searchParams.set(
      'start_date_created_at',
      options.start_date_created_at instanceof Date ? options.start_date_created_at.toISOString() : options.start_date_created_at,
    );
  }

  if (options.end_date_created_at) {
    searchParams.set(
      'end_date_created_at',
      options.end_date_created_at instanceof Date ? options.end_date_created_at.toISOString() : options.end_date_created_at,
    );
  }

  if (options.id_location && options.id_location.length > 0) {
    searchParams.set('id_location', options.id_location.join(','));
  }

  if (options.id_route_transaction && options.id_route_transaction.length > 0) {
    searchParams.set('id_route_transaction', options.id_route_transaction.join(','));
  }

  if (options.id_route_day && options.id_route_day.length > 0) {
    searchParams.set('id_route_day', options.id_route_day.join(','));
  }

  if (options.operation_type && options.operation_type.length > 0) {
    searchParams.set('operation_type', options.operation_type.join(','));
  }

  if (options.id_work_day && options.id_work_day.length > 0) {
    searchParams.set('id_work_day', options.id_work_day.join(','));
  }
}

export async function recursiveListDayOperations(options?: ListDayOperationsOptions): Promise<RawWorkDayOperationHistoricApiResponse[]> {
  const allDayOperations: RawWorkDayOperationHistoricApiResponse[] = [];
  let nextItem: string | undefined = options?.nextItem;

  try {
    do {
      const searchParams = new URLSearchParams();

      searchParams.set('limit', String(options?.limit ?? 200));
      appendListDayOperationsFilters(searchParams, options);

      if (nextItem) {
        searchParams.set('next_item', nextItem);
      }

      const urlToRequest = `/business-operation-route/work-days/operations?${searchParams.toString()}`;

      const response = await apiClient.get<RawWorkDayOperationHistoricApiResponse[]>(urlToRequest);

      if (response.data && response.data.length > 0) {
        allDayOperations.push(...response.data);
      }

      nextItem = response.meta?.has_next_page ? response.meta.next_item : undefined;

    } while (nextItem);

    return allDayOperations;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to list day operations: ${message}`);
  }
}

export async function retrieveWorkDays(options?: ListWorkDaysOptions):Promise<WorkDayInformationDTO[]>  {
  try {
    const searchParams = new URLSearchParams();
    searchParams.set('limit', String(options?.limit ?? 200));

    if (options?.nextItem) {
      searchParams.set('next_item', options.nextItem);
    }

    if (options?.start_date_start_work_day) {
      searchParams.set('start_date_start_work_day', options.start_date_start_work_day);
    }

    if (options?.end_date_end_work_day) {
      searchParams.set('end_date_end_work_day', options.end_date_end_work_day);
    }

    if (options?.final_pretty_cash?.length) {
      searchParams.set('final_pretty_cash', options.final_pretty_cash.join(','));
    }

    if (options?.id_route_day?.length) {
      searchParams.set('id_route_day', options.id_route_day.join(','));
    }

    if (options?.id_vendor?.length) {
      searchParams.set('id_vendor', options.id_vendor.join(','));
    }

    if (options?.id_pay_stub?.length) {
      searchParams.set('id_pay_stub', options.id_pay_stub.join(','));
    }

    const urlToRequest = `/business-operation-route/work-days?${searchParams.toString()}`;
    const response = await apiClient.get<WorkDayInformationDTO[]>(urlToRequest);
    return response.data;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to retrieve work days: ${message}`);
  }
}

export async function retrieveWorkDayById(id_work_day: string[]): Promise<WorkDayInformationDTO[]> {
  try {
    const urlToRequest = `/business-operation-route/work-days/ids`;
    const response = await apiClient
      .post<WorkDayInformationDTO[],{id_work_days: string[]}>(urlToRequest, {id_work_days: id_work_day});
    return response;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    // throw new Error(`Failed to retrieve work days: ${message}`);
    return [];
  }
}


// Replication operations
export async function upsertWorkdayInformations(informations: WorkDayInformationServerModel[]): Promise<void> {
  console.log("Insterting work day information")
  if (!informations || informations.length === 0) return;
  try {
    const workdayToUpsert = informations[0];
    console.log("Work day to upsert: ", workdayToUpsert)
    const { id_work_day, final_petty_cash, finish_date } = workdayToUpsert;
    console.log("Retrieve work days: ", id_work_day)
    const workDayInformationServerModel = await retrieveWorkDayById([ id_work_day ])
    console.log("retrieved work days: ", workDayInformationServerModel)
    if(workDayInformationServerModel.length === 0) {
      console.log("Start day")
      // Probably: workday is being create but with another id
      await apiClient.post<WorkDayInformationServerModel, WorkDayInformationServerModel>(
        '/business-operation-route/work-days',
        workdayToUpsert
      );
    } else {
      if(workDayInformationServerModel.at(0)!.final_petty_cash === null 
      || workDayInformationServerModel.at(0)!.finish_date === null) {
        console.log("Finsih day")
        if (finish_date !== null && final_petty_cash)
        await apiClient.patch<WorkDayInformationServerModel, FinishWorkDay>(
          `/business-operation-route/work-days/${workdayToUpsert.id_work_day}`,
          {
            finish_date: finish_date,
            final_petty_cash: final_petty_cash
          }
        );
      } else {
        console.log("Business operation finished successfully.")
      }
    }
  } catch (error: any) {
    throw new Error(`Failed to upsert workday information: ${error.message}`);
  }
}



export async function upsertDayOperations(idWorkDay: string, operations: DayOperationServerModel[]): Promise<void> {
  if (!operations || operations.length === 0) return;

  try {
    await apiClient.post<unknown, UpsertDayOperations>(
      '/business-operation-route/work-days/operations',
      {
        id_work_day: idWorkDay, 
        operations: operations
      }
    );
  } catch (error: any) {
    throw new Error(`Failed to upsert day operations: ${error.message}`);
  }
}