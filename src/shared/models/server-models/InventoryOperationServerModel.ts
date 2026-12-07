// Interfaces
import { ReplicationDataInterface } from "@/shared/interfaces/ReplicationDataInterface";

// Models
import InventoryOperationDescriptionServerModel from "@/shared/models/server-models/InventoryOperationDescriptionServerModel";

export default interface InventoryOperationServerModel extends ReplicationDataInterface {
  id_inventory_operation: string,
  date: string;
  state: number;
  id_inventory_operation_type: string,
  id_work_day: string,
  id_user: string,
  inventory_operation_descriptions: InventoryOperationDescriptionServerModel[],
}
