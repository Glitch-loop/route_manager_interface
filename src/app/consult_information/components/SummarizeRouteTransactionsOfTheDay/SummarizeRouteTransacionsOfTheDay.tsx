'use client';

// Libraries
import { Accordion, AccordionDetails, AccordionSummary } from "@mui/material";

// Types
import type { SummarizeRouteTransacionsOfTheDayProp } from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/types";

// UI components
import RouteTransactionFormat from "@/app/consult_information/components/SummarizeRouteTransactionsOfTheDay/RouteTransactionFormat";

// Utils
import { getAddressOfStore } from "@/shared/utils/stores/utils";
import { capitalizeFirstLetterOfEachWord } from "@/shared/utils/strings/utils";

const SummarizeRouteTransacionsOfTheDay = ({
  products,
  locations,
  routeTransactions,
}: SummarizeRouteTransacionsOfTheDayProp) => {
  const itemPrintingOrder: string[] = [];
  const itemConsideredForPrinting = new Set<string>();
  const routeTransactionsByStore = new Map<
    string,
    typeof routeTransactions
  >();

  const routeTransactionOrderder = routeTransactions.sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );

  routeTransactionOrderder.forEach((routeTransaction) => {
    const { id_location } = routeTransaction;
    if (!routeTransactionsByStore.has(id_location)) {
      routeTransactionsByStore.set(id_location, []);
      if (!itemConsideredForPrinting.has(id_location)) {
        itemPrintingOrder.push(id_location);
        itemConsideredForPrinting.add(id_location);
      }
    }

    if (routeTransactionsByStore.has(id_location)) {
      routeTransactionsByStore.get(id_location)!.push(routeTransaction);
    }
  });

  return (
    <div className="flex flex-col">
      {
        // [...routeTransactionsByStore.entries()]
        itemPrintingOrder.map((idLocation) => {
          const routeTransactionsOfStore = routeTransactionsByStore.get(idLocation);

          if (routeTransactionsOfStore === undefined) return null;

          return (
            <Accordion key={idLocation}>
              <AccordionSummary>
                <AccordionDetails className="text-xl">
                  <div className="flex flex-row">
                    <span>
                      {locations.has(idLocation)
                        ? capitalizeFirstLetterOfEachWord(
                            locations.get(idLocation)?.location_name,
                          )
                        : "Tienda no especificada"}
                    </span>
                    <span className="mx-2">-</span>
                    <span className="italic mr-2">Registros: </span>
                    <span className="italic">
                      {routeTransactionsOfStore.length}
                    </span>
                  </div>
                  {locations.has(idLocation) && (
                    <span className="text-base">
                      {capitalizeFirstLetterOfEachWord(
                        getAddressOfStore(locations.get(idLocation)!),
                      )}
                    </span>
                  )}
                </AccordionDetails>
              </AccordionSummary>
              <AccordionDetails>
                {routeTransactionsOfStore.map((routeTransaction) => {
                  const { id_route_transaction } = routeTransaction;
                  return (
                    <RouteTransactionFormat
                      key={id_route_transaction}
                      routeTransaction={routeTransaction}
                      productsInventory={products}
                    />
                  );
                })}
              </AccordionDetails>
            </Accordion>
          );
        })
      }
    </div>
  );
};

export default SummarizeRouteTransacionsOfTheDay;
