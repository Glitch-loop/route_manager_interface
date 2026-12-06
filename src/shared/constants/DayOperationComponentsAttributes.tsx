import { DAY_OPERATIONS_ENUM } from "@/shared/enums/dayOperationsEnum";

interface DayOperationComponentsAttributesInterface {
  day_operation_color: string,
  day_operation_name: string,
  day_operation_hex_color: string
}

export const DAY_OPERATIONS_COMPONENTS_ATTRIBUTES:Record<DAY_OPERATIONS_ENUM, DayOperationComponentsAttributesInterface> = {
  // Related to inventory.
  [DAY_OPERATIONS_ENUM.start_shift_inventory]: { 
    day_operation_name: "inventario inicial",
    day_operation_color: "bg-red-300",
    day_operation_hex_color: "#fca5a5"
  },
  [DAY_OPERATIONS_ENUM.restock_inventory]: {
    day_operation_name: "reabastecimiento de inventario",
    day_operation_color: "bg-red-300",
    day_operation_hex_color: "#fca5a5"
  },
  [DAY_OPERATIONS_ENUM.end_shift_inventory]: {
    day_operation_name: "inventario final",
    day_operation_color: "bg-red-300",
    day_operation_hex_color: "#fca5a5"
  },
  [DAY_OPERATIONS_ENUM.product_devolution_inventory]: {
    day_operation_name: "devolución de producto a inventario",
    day_operation_color: "bg-red-300",
    day_operation_hex_color: "#fca5a5"
  },
  [DAY_OPERATIONS_ENUM.consult_inventory]: {
    day_operation_name: "consulta de inventario",
    day_operation_color: "bg-red-300",
    day_operation_hex_color: "#fca5a5"
  },
  [DAY_OPERATIONS_ENUM.cancel_inventory_operation]: {
    day_operation_name: "cancelación de operación de inventario",
    day_operation_color: "bg-red-300",
    day_operation_hex_color: "#fca5a5"
  },

  // Related to route transactions.
  [DAY_OPERATIONS_ENUM.product_devolution]: {
    day_operation_name: "devolución de producto",
    day_operation_color: "",
    day_operation_hex_color: ""
  },
  [DAY_OPERATIONS_ENUM.sales]: {
    day_operation_name: "venta",
    day_operation_color: "",
    day_operation_hex_color: ""
  },
  [DAY_OPERATIONS_ENUM.sample]: {
    day_operation_name: "Cortesia",
    day_operation_color: "",
    day_operation_hex_color: ""
  },
  [DAY_OPERATIONS_ENUM.product_reposition]: {
    day_operation_name: "reposición de producto",
    day_operation_color: "",
    day_operation_hex_color: ""
  },
  [DAY_OPERATIONS_ENUM.route_transaction]: {
    day_operation_name: "transacción de ruta",
    day_operation_color: "bg-blue-600",
    day_operation_hex_color: "#2563eb"
  },
  [DAY_OPERATIONS_ENUM.cancel_route_transaction]: {
    day_operation_name: "cancelación de transacción de ruta",
    day_operation_color: "bg-blue-300",
    day_operation_hex_color: "#93c5fd"
  },

  // Related to client operations.
  [DAY_OPERATIONS_ENUM.prospect_registration]: {
    day_operation_name: "registro de prospecto",
    day_operation_color: "bg-green-300",
    day_operation_hex_color: "#86efac"
  },
  [DAY_OPERATIONS_ENUM.new_client_confirmation]: {
    day_operation_name: "confirmación de nuevo cliente",
    day_operation_color: "bg-green-600",
    day_operation_hex_color: "#16a34a"
  },
  [DAY_OPERATIONS_ENUM.attention_out_of_route]: {
    day_operation_name: "atención fuera de ruta",
    day_operation_color: "bg-orange-600",
    day_operation_hex_color: "#ea580c"
  },
  [DAY_OPERATIONS_ENUM.route_client_attention]: {
    day_operation_name: "atención a cliente de ruta",
    day_operation_color: "bg-gray-500",
    day_operation_hex_color: "#6b7280"
  },
  [DAY_OPERATIONS_ENUM.attend_client_petition]: {
    day_operation_name: "atención a petición de cliente",
    day_operation_color: "bg-amber-500",
    day_operation_hex_color: "#f59e0b"
  },
  [DAY_OPERATIONS_ENUM.client_visited]: {
    day_operation_name: "cliente visitado",
    day_operation_color: "bg-orange-300",
    day_operation_hex_color: "#fdba74"
  },
}


