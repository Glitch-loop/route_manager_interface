'use client'

// Libraries
import React from 'react';

// DTOs
import { ProductDTO } from '@/shared/dtos/ProductDTO';
import { LocationDTO } from '@/shared/dtos/LocationDTO';
import { RouteTransactionDTO } from '@/shared/dtos/RouteTransactionDTO';



// Components
import RouteTransactionFormat from './RouteTransactionFormat';
import { Accordion, AccordionDetails, AccordionSummary } from '@mui/material';

// Utils
import { capitalizeFirstLetterOfEachWord } from '@/shared/utils/strings/utils';
import { getAddressOfStore } from '@/shared/utils/stores/utils';
type SummarizeRouteTransacionsOfTheDayProp = {
  products: Map<string, ProductDTO>,
  locations: Map<string,LocationDTO>,
  routeTransactions: RouteTransactionDTO[],
}

const SummarizeRouteTransacionsOfTheDay = ({
    products,
    locations,
    routeTransactions,
  }: SummarizeRouteTransacionsOfTheDayProp) => {
    const itemPrintingOrder: string[] = [];
    const itemConsideredForPrinting: Set<string> = new Set<string>();
    const routeTransactionsByStore:Map<string, RouteTransactionDTO[]> = new Map<string, RouteTransactionDTO[]>();

    const routeTransactionOrderder = routeTransactions
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    
    routeTransactionOrderder.forEach((routeTransaction:RouteTransactionDTO) => {
      const { id_location } = routeTransaction;
      if(!routeTransactionsByStore.has(id_location)) {
        routeTransactionsByStore.set(id_location, []);
        if (!itemConsideredForPrinting.has(id_location)) {
          itemPrintingOrder.push(id_location);
          itemConsideredForPrinting.add(id_location);
        }
      } 
      
      if (routeTransactionsByStore.has(id_location)) routeTransactionsByStore.get(id_location)!.push(routeTransaction);
      
    });
    
  return (
    <div className='flex flex-col'>
      { 
      // [...routeTransactionsByStore.entries()]
      itemPrintingOrder.map((idLocation) => {
        const routeTransactionsOfStore: RouteTransactionDTO[]|undefined
          = routeTransactionsByStore.get(idLocation);

        if (routeTransactionsOfStore === undefined) return null;

        return (
          <Accordion
          key={idLocation}>
            <AccordionSummary>
              <AccordionDetails className='text-xl'>
                <div className='flex flex-row'>
                  <span>
                    {locations.has(idLocation)
                      ? capitalizeFirstLetterOfEachWord(locations.get(idLocation)?.location_name)
                      : "Tienda no especificada"}
                  </span>
                  <span className='mx-2'>-</span>
                  <span className='italic mr-2'>Registros: </span><span className='italic'>{routeTransactionsOfStore.length}</span>
                </div>
                {locations.has(idLocation) &&
                  <span className='text-base'>
                    {capitalizeFirstLetterOfEachWord(getAddressOfStore(locations.get(idLocation)!))}
                  </span>
                }
              </AccordionDetails>
            </AccordionSummary>
            <AccordionDetails>
              { routeTransactionsOfStore.map((routeTransaction) => {
                const { id_route_transaction } = routeTransaction;
                return (
                  <RouteTransactionFormat
                    key={id_route_transaction}
                    routeTransaction={routeTransaction}
                    productsInventory={products}
                  />
                )
              })}
            </AccordionDetails>
          </Accordion>
        )})}
    </div>
  );
};

export default SummarizeRouteTransacionsOfTheDay;
