// Types
import type { ProductTableRouteTransactionProps } from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/types";

// UI components
import SubtotalLine from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/components/SubtotalLine";

const ProductTableRouteTransaction = ({
  arrayProducts,
  productsInventory,
  totalSectionCaptionMessage = "Total: ",
  emptyMovementCaption = "Ningún movimiento en la operación",
}: ProductTableRouteTransactionProps) => {
  const styleRow = "flex basis-1/4 justify-center text-center text-black";
  const styleHeader =
    "flex basis-1/4 justify-center text-center text-black font-bold";

  return (
    <div className="w-11/12 flex flex-col items-center">
      <div className="w-full flex flex-row items-center">
        <span className={styleHeader}>Producto</span>
        <span className={styleHeader}>Precio</span>
        <span className={styleHeader}>Cantidad</span>
        <span className={styleHeader}>Valor</span>
      </div>
      {arrayProducts.length > 0 ? (
        arrayProducts.map((description) => (
          <div
            key={description.id_route_transaction_description}
            className="w-full my-1 flex flex-row items-center justify-center"
          >
            <span className={styleRow}>
              {productsInventory.get(description.id_product)?.product_name ??
                `Producto no encontrado (${description.id_product})`}
            </span>
            <span className={styleRow}>${description.price_at_moment}</span>
            <span className={styleRow}>{description.quantity}</span>
            <span className={styleRow}>
              ${description.quantity * description.price_at_moment}
            </span>
          </div>
        ))
      ) : (
        <span className="text-black text-xl text-center mt-3">
          {emptyMovementCaption}
        </span>
      )}
      {/* Getting subtotal product devolution */}
      {arrayProducts.length > 0 && (
        <SubtotalLine
          description={totalSectionCaptionMessage}
          total={Math.abs(
            arrayProducts.reduce(
              (total, description) =>
                total + description.price_at_moment * description.quantity,
              0,
            ),
          ).toString()}
          fontclassName="font-bold italic span-base"
        />
      )}
    </div>
  );
};

export default ProductTableRouteTransaction;
