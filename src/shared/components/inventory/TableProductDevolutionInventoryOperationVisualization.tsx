import React from 'react';
import { Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

import { InventoryOperationDTO } from '@/shared/dtos/InventoryOperationDTO';
import { ProductDTO } from '@/shared/dtos/ProductDTO';
import { RouteTransactionDTO } from '@/shared/dtos/RouteTransactionDTO';
import { DAY_OPERATIONS_ENUM } from '@/shared/enums/dayOperationsEnum';
import { TRANSACTION_STATUS_ENUM } from '@/shared/enums/routeStatusEnum';

const headerTitleTableStyle = 'min-w-[5rem] w-24';
const textHeaderTableStyle = 'text-sm leading-tight text-center text-black';
const cellTableStyle = 'text-center';
const cellTableStyleWithAmountOfProduct = 'text-center bg-amber-100';
const textRowTableStyle = 'text-sm text-center text-black';

// Supply active devolution inventory operations and transactions scoped to the selected workday.
type TableProductDevolutionInventoryOperationVisualizationProps = {
  availableProducts: ProductDTO[];
  devolutionInventory: InventoryOperationDTO[];
  routeTransactionOperations: RouteTransactionDTO[];
};

const TableProductDevolutionInventoryOperationVisualization = ({
  availableProducts,
  devolutionInventory,
  routeTransactionOperations,
}: TableProductDevolutionInventoryOperationVisualizationProps) => {
  const sortedProducts = [...availableProducts].sort((a, b) => a.order_to_show - b.order_to_show);

  return (
    <Paper sx={{ width: '100%', overflow: 'hidden' }}>
      {(devolutionInventory.length > 0 || routeTransactionOperations.length > 0) ? (
        <TableContainer>
          <Table size="small" sx={{ '& .MuiTableCell-root': { padding: '6px 8px', textAlign: 'center' } }}>
            <TableHead>
              <TableRow>
                <TableCell className={headerTitleTableStyle}>
                  <span className={textHeaderTableStyle}>Producto</span>
                </TableCell>
                <TableCell className={headerTitleTableStyle}>
                  <span className={textHeaderTableStyle}>Devolución reportada</span>
                </TableCell>
                <TableCell className={headerTitleTableStyle}>
                  <span className={textHeaderTableStyle}>Dev. en transacciones</span>
                </TableCell>
                <TableCell className={headerTitleTableStyle}>
                  <span className={`${textHeaderTableStyle} font-bold underline`}>Discrepancia</span>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedProducts.map((product) => {
                const inventoryQuantity = devolutionInventory.reduce(
                  (total, operation) => total + operation.inventory_operation_descriptions.reduce(
                    (subtotal, description) => subtotal + (description.id_product === product.id_product ? description.quantity : 0),
                    0
                  ),
                  0
                );
                const transactionQuantity = routeTransactionOperations.reduce((total, transaction) => {
                  if (transaction.state !== TRANSACTION_STATUS_ENUM.ACTIVE) return total;
                  return total + transaction.transaction_description.reduce(
                    (subtotal, description) => subtotal + (
                      description.id_product === product.id_product
                      && description.id_transaction_operation_type === DAY_OPERATIONS_ENUM.product_devolution
                        ? description.quantity
                        : 0
                    ),
                    0
                  );
                }, 0);
                const discrepancy = transactionQuantity - inventoryQuantity;

                return (
                  <TableRow key={product.id_product}>
                    <TableCell className={cellTableStyle}>
                      <span className={textRowTableStyle}>{product.product_name}</span>
                    </TableCell>
                    <TableCell className={inventoryQuantity > 0 ? cellTableStyleWithAmountOfProduct : cellTableStyle}>
                      <span className={textRowTableStyle}>{inventoryQuantity}</span>
                    </TableCell>
                    <TableCell className={transactionQuantity > 0 ? cellTableStyleWithAmountOfProduct : cellTableStyle}>
                      <span className={textRowTableStyle}>{transactionQuantity}</span>
                    </TableCell>
                    <TableCell className={`${cellTableStyle} ${discrepancy === 0 ? 'bg-green-200' : 'bg-red-200'}`}>
                      <span className={textRowTableStyle}>
                        {discrepancy === 0 ? '✓' : (discrepancy > 0 ? `+${discrepancy}` : discrepancy)}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <div className="w-full flex flex-col justify-center">
          <span>No se ha podido recuperar los registros</span>
        </div>
      )}
    </Paper>
  );
};

export default TableProductDevolutionInventoryOperationVisualization;
