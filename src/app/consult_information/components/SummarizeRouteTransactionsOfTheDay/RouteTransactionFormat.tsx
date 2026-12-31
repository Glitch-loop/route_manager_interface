// Constants
import { DAY_OPERATIONS_ENUM } from "@/shared/enums/dayOperationsEnum";
import { TRANSACTION_STATUS_ENUM } from "@/shared/enums/routeStatusEnum";

// Interfaces
import type { IAccountabilityItem } from "@/shared/interfaces/legacyInterfaces";

// Types
import type { RouteTransactionFormatProps } from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/types";

// UI components
import SectionTitle from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/components/SectionTitle";
import TotalsSummarize from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/components/TotalsSummarize";
import ProductTableRouteTransaction from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/components/ProductTableRouteTransaction";
import AccountabilityTypeSummarizeProcess from "@/app/consult_information/components/AccountabilityTypeSummarizeProcess/AccountabilityTypeSummarizeProcess";

// Utils
import { formatNumberAsAccountingCurrency } from "@/shared/utils/strings/utils";
import { cast_string_to_date_hour_format } from "@/shared/utils/date/utils";
import { calculateTotalAmountOfTransactionDescriptionFromTransaction } from "@/shared/utils/transactions/utils";

const RouteTransactionFormat = ({
  routeTransaction,
  productsInventory,
}: RouteTransactionFormatProps) => {
  const { transaction_description } = routeTransaction;
  const productsDevolution = transaction_description.filter(
    (desc) => desc.id_transaction_operation_type === DAY_OPERATIONS_ENUM.product_devolution,
  );
  const productsReposition = transaction_description.filter(
    (desc) => desc.id_transaction_operation_type === DAY_OPERATIONS_ENUM.product_reposition,
  );
  const productsSale = transaction_description.filter(
    (desc) => desc.id_transaction_operation_type === DAY_OPERATIONS_ENUM.sales,
  );
  const productsSample = transaction_description.filter(
    (desc) => desc.id_transaction_operation_type === DAY_OPERATIONS_ENUM.sample,
  );
  const isActive = routeTransaction.state === TRANSACTION_STATUS_ENUM.ACTIVE;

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

  const productDevolutionBalance = subtotalProductReposition - subtotalProductDevolution;

  const contentOftheOperation: IAccountabilityItem[] = [
    {
      message: "*Total devolución:",
      value: formatNumberAsAccountingCurrency(subtotalProductDevolution * -1),
      isUnderline: false,
      isBold: false,
      isItalic: false,
      isSeparateLine: false,
    },
    {
      message: "*Total reposición:",
      value: formatNumberAsAccountingCurrency(subtotalProductReposition),
      isUnderline: false,
      isBold: false,
      isItalic: false,
      isSeparateLine: false,
    },
    {
      message: "**Diferencia:",
      value: formatNumberAsAccountingCurrency(productDevolutionBalance),
      isUnderline: false,
      isBold: true,
      isItalic: false,
      isSeparateLine: false,
    },
    {
      message: "",
      value: "",
      isUnderline: false,
      isBold: false,
      isItalic: false,
      isSeparateLine: true,
    },
    {
      message: "",
      value: "",
      isUnderline: false,
      isBold: false,
      isItalic: false,
      isSeparateLine: true,
    },
  ];

  return (
    <div className="flex flex-row justify-center pt-7">
      <div
        className={`${isActive ? "bg-slate-300" : "bg-slate-200"} border p-2 flex flex-col justify-center items-center rounded-md`}
      >
        <div className="w-full flex flex-col">
          <SectionTitle
            title={`Transacción - ${cast_string_to_date_hour_format(routeTransaction.created_at)}`}
            caption={isActive ? "" : "(Cancelada)"}
            titlePositionStyle="text-center w-full items-center justify-center"
          />
          {/* Product devolution section */}
          <SectionTitle
            title="Devolución de producto"
            caption=""
            titlePositionStyle="text-center w-full flex flex-row items-center justify-center"
          />
          <ProductTableRouteTransaction
            arrayProducts={productsDevolution}
            productsInventory={productsInventory}
            totalSectionCaptionMessage="Total devolución: "
          />
          {/* Product reposition section */}
          <SectionTitle
            title="Reposición de producto"
            caption=""
            titlePositionStyle="text-center w-full flex flex-row items-center justify-center"
          />
          <ProductTableRouteTransaction
            arrayProducts={productsReposition}
            productsInventory={productsInventory}
            totalSectionCaptionMessage="Total reposición: "
          />

          {/* Product devolution balance */}
          <AccountabilityTypeSummarizeProcess
            titleOfSummarize=""
            contentOfSummariaze={contentOftheOperation}
          />
          {/* Product sale section */}
          <SectionTitle
            title="Venta"
            caption=""
            titlePositionStyle="text-center w-full flex flex-row items-center justify-center"
          />
          <ProductTableRouteTransaction
            arrayProducts={productsSale}
            productsInventory={productsInventory}
            totalSectionCaptionMessage="Total venta: "
          />
          <div className="w-full flex flex-row justify-center items-center">
            <div className="w-11/12 bg-black py-px my-1" />
          </div>
          {/* Totals sections */}
          <TotalsSummarize routeTransaction={routeTransaction} />
          <div className="w-full flex flex-row justify-center items-center">
            <div className="w-11/12 bg-black py-px my-1" />
          </div>
          {/* Sample sections */}
          <SectionTitle
            title="Cortesía"
            caption=""
            titlePositionStyle="text-center w-full flex flex-row items-center justify-center"
          />
          <ProductTableRouteTransaction
            arrayProducts={productsSample}
            productsInventory={productsInventory}
            totalSectionCaptionMessage="Valor total de cortesía: "
          />
          <div className="w-full flex flex-row justify-center items-center">
            <div className="w-11/12 bg-black py-px my-1" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteTransactionFormat;
