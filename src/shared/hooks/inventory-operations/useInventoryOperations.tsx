import { useEffect, useState } from "react";
import { InventoryOperationDTO } from "@/shared/dtos/InventoryOperationDTO";
import { retrieveInventoryOperationsByIds } from "@/shared/actions/inventoryOperationActions";
import { DayOperationDTO } from "@/shared/dtos/DayOperationDTO";
import { DAY_OPERATIONS_ENUM } from "@/shared/enums/dayOperationsEnum";

export function useInventoryOperations() {
  const [inventoryOperations, setInventories] = useState<InventoryOperationDTO[]|null>(null);
  const [invOpInDayOperations, setInvOpInDayOperations] = useState<DayOperationDTO[]>([]);

  const handleRetrieveAllInventoryOperationFromWorkDay = async (idWorkDay: string, dayOperations: DayOperationDTO[]) => {
    const inventoryOperationSet: Set<string> = new Set<string>()

    dayOperations.forEach((dayOperations) => {
      const { id_work_day, id_inventory_operation } = dayOperations;
      if (id_work_day === idWorkDay && id_inventory_operation !== null) {
        inventoryOperationSet.add(id_inventory_operation);
        setInvOpInDayOperations(dayOperations); 
      }
    });

    setInventories(await retrieveInventoryOperationsByIds([ ...inventoryOperationSet ]));
  }

  const handleRetrieveInventoryOperationFromState = (inventoryOpType: DAY_OPERATIONS_ENUM):
    InventoryOperationDTO[]|undefined => {
    const inventoryOperationOfTheSearchedType: InventoryOperationDTO[] = [];
    const inventoryOperationTarget: Set<string> = new Set<string>();
    if (inventoryOperations === null) return undefined;
    
    invOpInDayOperations.forEach((dayOp) => {
      const { id_operation_type, id_inventory_operation } = dayOp;
      if (id_operation_type === inventoryOpType && id_inventory_operation !== null) {
        inventoryOperationTarget.add(id_inventory_operation); 
      }
    })
    
    
    inventoryOperationOfTheSearchedType.forEach((invOp) => {
      const { id_inventory_operation } = invOp;
      if(inventoryOperationTarget.has(id_inventory_operation)) 
        inventoryOperationOfTheSearchedType.push(invOp);
    });

    return inventoryOperationOfTheSearchedType;
  }

  return {
    inventoryOperations,
    handleRetrieveAllInventoryOperationFromWorkDay,
    handleRetrieveInventoryOperationFromState
  }
}