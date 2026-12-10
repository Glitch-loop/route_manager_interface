// Libraries
import React from 'react';

// Components
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

import { InventoryOperationDTO } from '@/shared/dtos/InventoryOperationDTO';
import { ProductDTO } from '@/shared/dtos/ProductDTO';
import { RouteTransactionDTO } from '@/shared/dtos/RouteTransactionDTO';
import { DAY_OPERATIONS_ENUM } from '@/shared/enums/dayOperationsEnum';
import { TRANSACTION_STATUS_ENUM } from '@/shared/enums/routeStatusEnum';


const headerTitleTableStyle:string = 'h-32 w-28 flex flex-row justify-center items-center';
const viewTagHeaderTableStyle:string = 'w-full flex flex-row justify-center items-center';
const textHeaderTableStyle:string = 'h-16 text-xl align-middle text-center text-black flex flex-row justify-center items-center';

const rowTableStyle:string = 'h-32';
const cellTableStyle:string = 'flex flex-row justify-center';
const cellTableStyleWithAmountOfProduct:string = 'flex flex-row justify-center bg-amber-100';
const viewTagRowTableStyle:string = 'w-full flex flex-row items-center justify-center';
const textRowTableStyle:string = 'text-xl text-center text-black flex flex-row justify-center';



// Supply active inventory operations, classified and scoped to the selected workday.
// Route transactions must also belong to the selected workday.
type TableInventoryVisualizationProps = {
  inventory: ProductDTO[];
  initialInventory?: InventoryOperationDTO;
  restockInventories: InventoryOperationDTO[];
  returnedInventory?: InventoryOperationDTO;
  routeTransactions: RouteTransactionDTO[];
};

const TableInventoryVisualization = (
  {
    inventory,
    initialInventory,
    restockInventories,
    returnedInventory,
    routeTransactions,
  }: TableInventoryVisualizationProps) => {
    const inventoryWithdrawal = returnedInventory !== undefined;
    const inventoryOutflow = returnedInventory !== undefined;
    const finalOperation = returnedInventory !== undefined;
    const issueInventory = returnedInventory !== undefined;

    const getInventoryQuantity = (operation: InventoryOperationDTO | undefined, productId: string): number =>
      operation?.inventory_operation_descriptions.reduce(
        (total, description) => total + (description.id_product === productId ? description.quantity : 0),
        0
      ) ?? 0;

    const getTransactionQuantity = (productId: string, operationType: DAY_OPERATIONS_ENUM): number =>
      routeTransactions.reduce((total, transaction) => {
        if (transaction.state !== TRANSACTION_STATUS_ENUM.ACTIVE) return total;
        return total + transaction.transaction_description.reduce(
          (subtotal, description) => subtotal + (
            description.id_product === productId && description.id_transaction_operation_type === operationType
              ? description.quantity
              : 0
          ),
          0
        );
      }, 0);

  return (
    <Paper sx={{width: '100%', overflow: 'hidden'}}>
      { (initialInventory !== undefined
      || returnedInventory !== undefined
      || restockInventories.length > 0) ?
        <div className={`flex flex-row`}>
          {/* Datatable for the information for each concept */}
          <div className='flex basis-full overflow-x-hidden'>
            <TableContainer>
              <Table>
                {/* Header section */}
                <TableHead>
                  <TableRow>
                    <TableCell className={`${headerTitleTableStyle}`}>
                        <div className={`${viewTagHeaderTableStyle}`}>
                          <span className={`${textHeaderTableStyle}`}>
                            Producto
                          </span>
                        </div>
                    </TableCell>
                    {/* This field is never empty since it is necessary anytime */}
                    { initialInventory !== undefined &&
                      <TableCell className={`${headerTitleTableStyle}`}>
                        <div className={`${viewTagHeaderTableStyle}`}>
                          <span className={`${textHeaderTableStyle}`}>
                            Inventario inicial
                          </span>
                        </div>
                      </TableCell>
                    }
                    { restockInventories.length > 0 &&
                      restockInventories.map((currentInventory) => {
                        return (
                          <TableCell key={currentInventory.id_inventory_operation} className={`${headerTitleTableStyle}`}>
                            <div className={`${viewTagHeaderTableStyle}`}>
                              <span className={`${textHeaderTableStyle}`}>
                                Re-stock
                              </span>
                            </div>
                          </TableCell>
                        );
                      })
                    }
                    {/*
                      This field is never empty since it is the reason of this component (inventory operation)
                    */}
                    { inventoryWithdrawal &&
                      <TableCell className={`${headerTitleTableStyle}`}>
                        <div className={`${viewTagHeaderTableStyle}`}>
                          <span className={`${textHeaderTableStyle} font-bold underline`}>
                            Salida total
                          </span>
                        </div>
                      </TableCell>
                    }
                    { inventory.length > 0 &&
                      <TableCell className={`${headerTitleTableStyle}`}>
                        <div className={`${viewTagHeaderTableStyle}`}>
                          <span className={`${textHeaderTableStyle}`}>
                            Venta
                          </span>
                        </div>
                      </TableCell>
                    }
                    { inventory.length > 0 &&
                      <TableCell className={`${headerTitleTableStyle}`}>
                        <div className={`${viewTagHeaderTableStyle}`}>
                          <span className={`${textHeaderTableStyle}`}>
                            Cambio
                          </span>
                        </div>
                      </TableCell>
                    }
                    { inventoryOutflow &&
                      <TableCell className={`${headerTitleTableStyle}`}>
                        <div className={`${viewTagHeaderTableStyle}`}>
                          <span className={`${textHeaderTableStyle} font-bold underline`}>
                            Total vendido y cambiado
                          </span>
                        </div>
                      </TableCell>
                    }
                    { finalOperation &&
                      <TableCell className={`${headerTitleTableStyle}`}>
                        <div className={`${viewTagHeaderTableStyle}`}>
                          <span className={`${textHeaderTableStyle}`}>
                            Inventario final
                          </span>
                        </div>
                      </TableCell>
                    }
                    { returnedInventory !== undefined &&
                        <TableCell className={`${headerTitleTableStyle}`}>
                          <div className={`${viewTagHeaderTableStyle}`}>
                            <span className={`${textHeaderTableStyle}`}>
                              Inventario físico
                            </span>
                          </div>
                      </TableCell>
                    }
                    { issueInventory &&
                      <TableCell className={`${headerTitleTableStyle}`}>
                        <div className={`${viewTagHeaderTableStyle}`}>
                          <span className={`${textHeaderTableStyle} font-bold underline`}>
                            Problema con inventario
                          </span>
                        </div>
                      </TableCell>
                    }
                  </TableRow>
                </TableHead>
                {/* Body section */}
                <TableBody>
                  { (initialInventory !== undefined || returnedInventory !== undefined || restockInventories.length > 0) &&
                    inventory.map((product) => {
                      const id_product = product.id_product;
                      const product_name = product.product_name;
                      const initialInventoryOperationAmount = getInventoryQuantity(initialInventory, id_product);
                      const returnedInventoryOperationAmount = getInventoryQuantity(returnedInventory, id_product);
                      const soldInventoryOperationAmount = getTransactionQuantity(id_product, DAY_OPERATIONS_ENUM.sales);
                      const repositionInventoryOperationAmount = getTransactionQuantity(id_product, DAY_OPERATIONS_ENUM.product_reposition);
                      const restockInventoryOperationAmount = restockInventories.map(
                        (restock) => getInventoryQuantity(restock, id_product)
                      );
                      const withdrawalAmount = initialInventoryOperationAmount
                        + restockInventoryOperationAmount.reduce((total, amount) => total + amount, 0);
                      const inventoryOutflowAmount = soldInventoryOperationAmount + repositionInventoryOperationAmount;
                      const finalOperationAmount = withdrawalAmount - inventoryOutflowAmount;
                      const inventoryIssueAmount = finalOperationAmount - returnedInventoryOperationAmount;
                      return (
                        <TableRow className={`${rowTableStyle}`}
                        key={product.id_product}>
                            <TableCell className={`${cellTableStyle}`}>
                            <div className={`${viewTagRowTableStyle}`}>
                              <span className={`${textRowTableStyle}`}>
                                {product_name}
                              </span>
                            </div>
                          </TableCell>
                          {/* Initial inventory */}
                          { initialInventory !== undefined &&
                            <TableCell className={`${initialInventoryOperationAmount > 0 ? cellTableStyleWithAmountOfProduct : cellTableStyle}`}>
                              <div className={`${viewTagRowTableStyle}`}>
                                <span className={`${textRowTableStyle}`}>
                                  {initialInventoryOperationAmount}
                                </span>
                              </div>
                          </TableCell>

                          }
                          {/* Restock of product */}
                          { restockInventoryOperationAmount.length > 0 &&
                            restockInventoryOperationAmount.map((productAmount, index) => {
                              return (
                                <TableCell key={restockInventories[index].id_inventory_operation} className={`${productAmount > 0 ? cellTableStyleWithAmountOfProduct : cellTableStyle}`}>
                                  <div className={`${viewTagRowTableStyle}`}>
                                    <span className={`${textRowTableStyle}`}>
                                      {productAmount}
                                    </span>
                                  </div>
                                </TableCell>
                              );
                            })
                          }
                          {/* Inflow product */}
                          { inventoryWithdrawal === true &&
                            <TableCell className={`${withdrawalAmount > 0 ? cellTableStyleWithAmountOfProduct : cellTableStyle}`}>
                              <div className={`${viewTagRowTableStyle}`}>
                                <span className={`${textRowTableStyle}`}>
                                  {withdrawalAmount}
                                </span>
                              </div>
                            </TableCell>
                          }
                          {/* Product sold */}
                          { inventory.length > 0 &&
                            <TableCell className={`${soldInventoryOperationAmount > 0 ? cellTableStyleWithAmountOfProduct : cellTableStyle}`}>
                              <div className={`${viewTagRowTableStyle}`}>
                                <span className={`${textRowTableStyle}`}>
                                  {soldInventoryOperationAmount}
                                </span>
                              </div>
                            </TableCell>
                          }
                          {/* Product reposition */}
                          { inventory.length > 0 &&
                            <TableCell className={`${repositionInventoryOperationAmount > 0 ? cellTableStyleWithAmountOfProduct : cellTableStyle}`}>
                              <div className={`${viewTagRowTableStyle}`}>
                                <span className={`${textRowTableStyle}`}>
                                  {repositionInventoryOperationAmount}
                                </span>
                              </div>
                            </TableCell>
                          }
                          {/* Outflow product */}
                          { inventoryOutflow === true &&
                            <TableCell className={`${inventoryOutflowAmount > 0 ? cellTableStyleWithAmountOfProduct : cellTableStyle}`}>
                              <div className={`${viewTagRowTableStyle}`}>
                                <span className={`${textRowTableStyle}`}>
                                  {inventoryOutflowAmount}
                                </span>
                              </div>
                            </TableCell>
                          }
                          {/* Final inventory */}
                          { finalOperation === true &&
                            <TableCell className={`${finalOperationAmount > 0 ? cellTableStyleWithAmountOfProduct : cellTableStyle}`}>
                              <div className={`${viewTagRowTableStyle}`}>
                                <span className={`${textRowTableStyle}`}>
                                  {finalOperationAmount}
                                </span>
                              </div>
                            </TableCell>
                          }
                          {/* Returned inventory */}
                          { returnedInventory !== undefined &&
                            <TableCell className={`${returnedInventoryOperationAmount > 0 ? cellTableStyleWithAmountOfProduct : cellTableStyle}`}>
                              <div className={`${viewTagRowTableStyle}`}>
                                <span className={`${textRowTableStyle}`}>
                                  {returnedInventoryOperationAmount}
                                </span>
                              </div>
                            </TableCell>
                          }
                          {/* Inventory problem */}
                          { issueInventory === true &&
                            <TableCell className={`${cellTableStyle} 
                              ${inventoryIssueAmount === 0 ? 'bg-green-500' : 'bg-red-500'}`}>
                              <div className={`${viewTagRowTableStyle}`}>
                                <span className={`${textRowTableStyle}`}>
                                  {inventoryIssueAmount}
                                </span>
                              </div>
                            </TableCell>
                          }
                        </TableRow>
                      );
                    })
                  }
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </div> :
        <div className={`w-full flex flex-col justify-center`}>
          {/* <ActivityIndicator size={'large'} /> */}
          <span>No se ha podido recuperar los registros</span>
        </div>
      }
    </Paper>
  );
};

export default TableInventoryVisualization;
