// Libraries
import React from 'react';

// DTOs
import { ProductDTO } from '@/shared/dtos/ProductDTO';
import { RouteTransactionDTO } from '@/shared/dtos/RouteTransactionDTO';

// Utils
import { DAY_OPERATIONS_ENUM } from '@/shared/enums/dayOperationsEnum';
import { TRANSACTION_STATUS_ENUM } from '@/shared/enums/routeStatusEnum';

// Components
import SectionTitle from './route_transaction_format_elements/SectionTitle';
import TotalsSummarize from '@/components/route_tranactions/route_transaction_format_elements/TotalsSummarize';
import ProductTableRouteTransaction from '@/components/route_tranactions/route_transaction_format_elements/ProductTableRouteTransaction';

// Controllers
import { cast_string_to_date_hour_format } from '@/shared/utils/date/utils';
import AccountabilityTypeSummarizeProcess from '@/components/general/AccountabilityTypeSummarizeProcess';
import { formatToCurrency } from '@/utils/saleFunctionUtils';
import { calculateTotalAmountOfTransactionDescriptionFromTransaction } from '@/shared/utils/transactions/utils';
import { IAccountabilityItem } from '@/interfaces/interfaces';

type RouteTransactionFormatProps = {
  routeTransaction:RouteTransactionDTO,
  productsInventory:Map<string, ProductDTO> 
}

const RouteTransactionFormat = ({
  routeTransaction,
  productsInventory
}: RouteTransactionFormatProps) => {

  const { transaction_description } = routeTransaction;
  const productsDevolution = transaction_description.filter((desc) => desc.id_transaction_operation_type === DAY_OPERATIONS_ENUM.product_devolution);
  const productsReposition = transaction_description.filter((desc) => desc.id_transaction_operation_type === DAY_OPERATIONS_ENUM.product_reposition);
  const productsSale = transaction_description.filter((desc) => desc.id_transaction_operation_type === DAY_OPERATIONS_ENUM.sales);
  const productsSample = transaction_description.filter((desc) => desc.id_transaction_operation_type === DAY_OPERATIONS_ENUM.sample);
  const isActive = routeTransaction.state === TRANSACTION_STATUS_ENUM.ACTIVE;

  const subtotalProductDevolution = calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.product_devolution, routeTransaction);
  const subtotalProductReposition = calculateTotalAmountOfTransactionDescriptionFromTransaction(DAY_OPERATIONS_ENUM.product_reposition, routeTransaction);

  // Getting product devolution balance
  const productDevolutionBalance = subtotalProductReposition - subtotalProductDevolution;

  // -- Summarize content --
  // Product devolution 
    const contentOftheOperation:IAccountabilityItem[] = [
      {
        message: "*Total devolución:",
        value: formatToCurrency(subtotalProductDevolution * -1),
        isUnderline: false,
        isBold: false,
        isItalic: false,
        isSeparateLine: false,
      },
      {
        message: "*Total reposición:",
        value: formatToCurrency(subtotalProductReposition),
        isUnderline: false,
        isBold: false,
        isItalic: false,
        isSeparateLine: false,
      },
      {
        message: "**Diferencia:",
        value: formatToCurrency(productDevolutionBalance),
        isUnderline: false,
        isBold: true,
        isItalic: false,
        isSeparateLine: false,
      },
      {
        message: '',
        value: '',
        isUnderline: false,
        isBold: false,
        isItalic: false,
        isSeparateLine: true,
      },
      {
        message: '',
        value: '',
        isUnderline: false,
        isBold: false,
        isItalic: false,
        isSeparateLine: true,
      },

    ];

  return (
    <div className={`flex flex-row justify-center pt-7`}>
      <div className={`${isActive ? 'bg-slate-300' : 'bg-slate-200'} 
        border p-2 flex flex-col justify-center items-center rounded-md`}>
        <div className={`w-full flex flex-col`}>
          <SectionTitle
            title={`Transacción - ${cast_string_to_date_hour_format(routeTransaction.created_at)}`}
            caption={isActive ? '' : '(Cancelada)'}
            titlePositionStyle={'text-center w-full items-center justify-center'}/>
          {/* Product devolution section */}
          <SectionTitle
            title={'Devolución de producto'}
            caption={''}
            titlePositionStyle={'text-center w-full flex flex-row items-center justify-center'}
          />
          <ProductTableRouteTransaction
            arrayProducts={productsDevolution}
            productsInventory={productsInventory}
            totalSectionCaptionMessage={'Total devolución: '}/>
          {/* Product reposition section */}
          <SectionTitle
            title={'Reposición de producto'}
            caption={''}
            titlePositionStyle={'text-center w-full flex flex-row items-center justify-center'}
            />
          <ProductTableRouteTransaction
            arrayProducts={productsReposition}
            productsInventory={productsInventory}
            totalSectionCaptionMessage={'Total reposición: '}/>

          {/* Product devolution balance */}
          <AccountabilityTypeSummarizeProcess 
            titleOfSummarize=''
            contentOfSummariaze={contentOftheOperation}
            />
          {/* Product sale section */}
          <SectionTitle
            title={'Venta'}
            caption={''}
            titlePositionStyle={'text-center w-full flex flex-row items-center justify-center'}
            />
          <ProductTableRouteTransaction
            arrayProducts={productsSale}
            productsInventory={productsInventory}
            totalSectionCaptionMessage={'Total venta: '}/>
          <div className="w-full flex flex-row justify-center items-center">
              <div className="w-11/12 bg-black py-px my-1"/>
          </div>
          {/* Totals sections */}
          <TotalsSummarize
              routeTransaction={routeTransaction}
          />
          <div className="w-full flex flex-row justify-center items-center">
            <div className="w-11/12 bg-black py-px my-1"/>
          </div>
          {/* Sample sections */}
          <SectionTitle
            title={'Cortesía'}
            caption={''}
            titlePositionStyle={'text-center w-full flex flex-row items-center justify-center'}
          />
          <ProductTableRouteTransaction
            arrayProducts={productsSample}
            productsInventory={productsInventory}
            totalSectionCaptionMessage={'Valor total de cortesía: '}/>
          <div className="w-full flex flex-row justify-center items-center">
            <div className="w-11/12 bg-black py-px my-1"/>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RouteTransactionFormat;
