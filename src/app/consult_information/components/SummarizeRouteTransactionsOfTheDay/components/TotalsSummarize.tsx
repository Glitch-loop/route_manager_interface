// Constants
import { DAY_OPERATIONS_ENUM } from "@/shared/enums/dayOperationsEnum";

// Interfaces
import type { IAccountabilityItem } from "@/shared/interfaces/legacyInterfaces";

// Types
import type { TotalsSummarizeProps } from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/types";

// UI components
import AccountabilityTypeSummarizeProcess from "@/app/consult_information/components/AccountabilityTypeSummarizeProcess/AccountabilityTypeSummarizeProcess";

// Utils
import { formatNumberAsAccountingCurrency } from "@/shared/utils/strings/utils"; 
import { 
  calculateTotalAmountOfTransactionDescriptionFromTransaction,
  calculateChange
} from "@/shared/utils/transactions/utils";

const TotalsSummarize = ({
  routeTransaction,
}: TotalsSummarizeProps) => {
  const subtotalProductDevolution =
    calculateTotalAmountOfTransactionDescriptionFromTransaction(
      DAY_OPERATIONS_ENUM.product_devolution,
      routeTransaction,
    );
  const subtotalProductReposition =
    calculateTotalAmountOfTransactionDescriptionFromTransaction(
      DAY_OPERATIONS_ENUM.product_reposition,
      routeTransaction,
    );
  const subtotalSaleProduct =
    calculateTotalAmountOfTransactionDescriptionFromTransaction(
      DAY_OPERATIONS_ENUM.sales,
      routeTransaction,
    );
  let productDevolutionBalance = 0;
  let greatTotal = 0;
  const cashReceived = routeTransaction.cash_received;

  const greatTotalNumber =
    subtotalSaleProduct + subtotalProductReposition - subtotalProductDevolution;

  productDevolutionBalance = subtotalProductReposition - subtotalProductDevolution;

  greatTotal =
    subtotalSaleProduct + subtotalProductReposition - subtotalProductDevolution;

  const cambioRecibido = calculateChange(greatTotalNumber, cashReceived);

  const paymentMethodlabel = `Metodo de pago (${routeTransaction.payment_method.payment_method_name}):`;

  const contentOftheOperation: IAccountabilityItem[] = [
    {
      message: "**Diferencia:",
      value: formatNumberAsAccountingCurrency(productDevolutionBalance),
      isUnderline: false,
      isBold: false,
      isItalic: true,
      isSeparateLine: false,
    },
    {
      message: "Total de venta:",
      value: formatNumberAsAccountingCurrency(subtotalSaleProduct),
      isUnderline: false,
      isBold: false,
      isItalic: false,
      isSeparateLine: false,
    },
    {
      message: "Gran total:",
      value: formatNumberAsAccountingCurrency(greatTotal),
      isUnderline: false,
      isBold: true,
      isItalic: false,
      isSeparateLine: false,
    },
  ];

  const contentOfTheChangeOfTheOperation: IAccountabilityItem[] = [
    {
      message: paymentMethodlabel,
      value: formatNumberAsAccountingCurrency(cashReceived),
      isUnderline: false,
      isBold: true,
      isItalic: false,
      isSeparateLine: false,
    },
    {
      message: "Cambio: ",
      value: formatNumberAsAccountingCurrency(cambioRecibido),
      isUnderline: false,
      isBold: true,
      isItalic: false,
      isSeparateLine: false,
    }
  ];

  return (
    <div className="w-full my-5 flex flex-col justify-center items-center">
      {/* Totals of the transaction */}
      <AccountabilityTypeSummarizeProcess
        titleOfSummarize=""
        contentOfSummariaze={contentOftheOperation}
      />
      {/* Payment method */}
      <AccountabilityTypeSummarizeProcess
        titleOfSummarize=""
        contentOfSummariaze={contentOfTheChangeOfTheOperation}
      />
    </div>
  );
};

export default TotalsSummarize;
