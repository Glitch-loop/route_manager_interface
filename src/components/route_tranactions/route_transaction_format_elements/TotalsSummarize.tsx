// Librarires
import React from 'react';

// Interfaces
import { IAccountabilityItem } from '../../../interfaces/interfaces';
import { RouteTransactionDTO } from '@/shared/dtos/RouteTransactionDTO';
import { calculateTotalAmountOfTransactionDescriptionFromTransaction } from '@/shared/utils/transactions/utils';

// Utils
import { calculateChange, formatToCurrency } from '@/utils/saleFunctionUtils';
import AccountabilityTypeSummarizeProcess from '@/components/general/AccountabilityTypeSummarizeProcess';
import { DAY_OPERATIONS_ENUM } from '@/shared/enums/dayOperationsEnum';

const TotalsSummarize = ({
  routeTransaction,
  }:{
  routeTransaction:RouteTransactionDTO
  }) => {
  const subtotalProductDevolution = calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.product_devolution, routeTransaction);
  const subtotalProductReposition = calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.product_reposition, routeTransaction);
  const subtotalSaleProduct = calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.sales, routeTransaction);
  let productDevolutionBalance:number = 0;
  let greatTotal:number = 0;
  const cashReceived = routeTransaction.cash_received;

  const greatTotalNumber = (subtotalSaleProduct + subtotalProductReposition - subtotalProductDevolution);

  // Getting product devolution balance
  productDevolutionBalance = subtotalProductReposition - subtotalProductDevolution;

  // Getting great total of the operation
  greatTotal = subtotalSaleProduct + subtotalProductReposition - subtotalProductDevolution

  const cambioRecibido:number = calculateChange(greatTotalNumber, cashReceived)

  // Related to payment method
  const paymentMethodlabel:string = `Metodo de pago (${routeTransaction.payment_method.payment_method_name}):`;

  // Making the page to display
  const contentOftheOperation:IAccountabilityItem[] = [
      {
          message: "Valor total de devolución de producto:",
          value: formatToCurrency(subtotalProductDevolution * -1),
          isUnderline: false,
          isBold: false,
          isItalic: false,
          isSeparateLine: false,
      },
      {
          message: "Valor total de reposición de producto:",
          value: formatToCurrency(subtotalProductReposition),
          isUnderline: false,
          isBold: false,
          isItalic: false,
          isSeparateLine: false,
      },
      {
          message: "Balance de devolución de producto:",
          value: formatToCurrency(productDevolutionBalance),
          isUnderline: false,
          isBold: true,
          isItalic: false,
          isSeparateLine: true,
      },
      {
          message: "Balance de devolución de producto:",
          value: formatToCurrency(productDevolutionBalance),
          isUnderline: false,
          isBold: false,
          isItalic: false,
          isSeparateLine: false,
      },
      {
          message: "Total de venta:",
          value: formatToCurrency(subtotalSaleProduct),
          isUnderline: false,
          isBold: false,
          isItalic: false,
          isSeparateLine: false,
      },
      {
          message: "Gran total:",
          value: formatToCurrency(greatTotal),
          isUnderline: false,
          isBold: true,
          isItalic: false,
          isSeparateLine: false,
      },
  ]

    const contentOfTheChangeOfTheOperation:IAccountabilityItem[] = [
      {
        message: paymentMethodlabel,
        value: formatToCurrency(cashReceived),
        isUnderline: false,
        isBold: true,
        isItalic: false,
        isSeparateLine: false,
      },
      {
        message: "Cambio: ",
        value: formatToCurrency(cambioRecibido),
        isUnderline: false,
        isBold: true,
        isItalic: false,
        isSeparateLine: false,
      }
    ]


  return (
    <div className={`w-full my-5 flex flex-col justify-center items-center`}>
      {/* Totals of the transaction */}
      <AccountabilityTypeSummarizeProcess 
        titleOfSummarize=''
        contentOfSummariaze={contentOftheOperation}
      />
      {/* Payment method */}
      <AccountabilityTypeSummarizeProcess
          titleOfSummarize=''
          contentOfSummariaze={contentOfTheChangeOfTheOperation}/>
    </div>
  );
};

export default TotalsSummarize;
