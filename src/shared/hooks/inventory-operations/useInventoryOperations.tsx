// Libraries
import { useState } from "react";

// Dtos
import { DayOperationDTO } from "@/shared/dtos/DayOperationDTO";
import { InventoryOperationDTO } from "@/shared/dtos/InventoryOperationDTO";

// Enums
import { DAY_OPERATIONS_ENUM } from "@/shared/enums/dayOperationsEnum";

// Actions
import { retrieveInventoryOperationsByIds } from "@/shared/actions/inventoryOperationActions";



export function useInventoryOperations() {
  const [inventoryOperations, setInventories] = useState<InventoryOperationDTO[]|null>(null);
  const [invOpInDayOperations, setInvOpInDayOperations] = useState<DayOperationDTO[]>([]);

  const handleRetrieveAllInventoryOperationFromWorkDay = async (idWorkDay: string, dayOperations: DayOperationDTO[]) => {
    console.log("RETRIEVE INVENTORY")
    const inventoryOperationSet: Set<string> = new Set<string>()
    const dayOperationsOfInventoryOp: DayOperationDTO[] = [];    

    dayOperations.forEach((dayOperation) => {
      const { id_work_day, id_inventory_operation } = dayOperation;
      if (id_work_day === idWorkDay && id_inventory_operation !== null) {
        inventoryOperationSet.add(id_inventory_operation);
        dayOperationsOfInventoryOp.push(dayOperation);
      }
    });
    console.log(dayOperationsOfInventoryOp)
    setInvOpInDayOperations(dayOperationsOfInventoryOp); 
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
    

    console.log("Inventories operation to retrieve: ", inventoryOperationTarget)
    inventoryOperations.forEach((invOp) => {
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