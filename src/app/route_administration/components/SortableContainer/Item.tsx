// Libraries
import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/react/sortable';
import { RemoveCircleOutline } from '@mui/icons-material';

// Dtos
import { LocationDTO } from '@/shared/dtos/LocationDTO';

// Components
import NumericValueCard from '@/shared/components/Cards/NumericValueCard/NumericValueCard';

// Utils
import { getAddressOfStore } from "@/shared/utils/stores/utils";
import { capitalizeFirstLetterOfEachWord } from '@/shared/utils/strings/utils';
import { Button, OutlinedInput } from '@mui/material';

type ItemType = {
    id: string,
    index: number,
    column: string
    locationData: LocationDTO|undefined,
    onSelectItem?: (routeDayId: string, routeDayLocationId: string) => void
    onLocateItem?: (position: "first" | "last" | "custom", place: number|null, routeDayId: string, routeDayLocationId: string) => void
    isDraggable?: boolean,
    isSelectable?: boolean,
    isSelected?: boolean,
}

export function Item({
  id, // Route day location id as id of the component.
  index, 
  column, // Route day id as id to determine to which column the component belongs.
  locationData,
  onSelectItem = () => null,
  onLocateItem,
  isDraggable = true,
  isSelectable = false,
  isSelected = false,
}: ItemType) {
  const {ref, isDragging} = useSortable({
    id,
    index,
    type: 'item',
    accept: 'item',
    group: column
  });

  const [showItemOperations, setShowItemOperations] = useState<boolean>(false);
  const [newLocation, setNewLocation] = useState<number|null>(null);

  // Definitions
  const storeName: string = `${index + 1} - ` + 
    (locationData ? locationData.location_name : "No disponible");
  
  const storeAddress: string = locationData ? getAddressOfStore(locationData) : "Not found";
  
  // Handlers
  const handleSelect = (id_route_day:string, id_route_day_store: string) => {
    onSelectItem(id_route_day, id_route_day_store);
  };

  const handleManualLocation = (event: React.ChangeEvent<HTMLTextAreaElement | HTMLInputElement>) => {
    const value = event.target.value;
    const position = Number(value);
    if (value !== '' && Number.isFinite(position)) {
      setNewLocation(position >= 0 ? position : 0);
    } else setNewLocation(null);
  };

  const handleLocateItem = (position: "first" | "last" | "custom", place: number|null, routeDayId: string, routeDayLocationId: string): void => {
    if (onLocateItem) {
      onLocateItem(position, place, routeDayId, routeDayLocationId);
      setNewLocation(null);
      setShowItemOperations(false);
    }
  }

  return (
    <>
      { showItemOperations && onLocateItem ?
        <div 
          onContextMenu={(event: React.MouseEvent<HTMLDivElement>) => {
            if (event) {
              event.preventDefault();
              if (event.button === 2) {
                setShowItemOperations(false);
                setNewLocation(null);
              }
              // onRightClick(column, id);
            }
          }}
          className='flex flex-col'>
          <span>Nueva posición de: </span>
          <span className='font-bold text-lg'>{capitalizeFirstLetterOfEachWord(storeName)}</span>
          <span className='font-bold text-sm'>{capitalizeFirstLetterOfEachWord(storeAddress)}</span>
          <div className='flex flex-row gap-1 justify-center items-center '>
            <Button
              onClick={() => handleLocateItem("first", null, column, id)}
              variant='contained'>Inicio</Button>
            <Button 
              onClick={() => handleLocateItem("last", null, column, id)}
              variant='contained'>Fin</Button>
            <div className='outline outline-1 outline-gray-400 h-10 mx-1' />
            <div className='flex flex-row ml-3 gap-2'>
                <OutlinedInput
                  type="number"
                  inputProps={{ 'aria-label': 'Nueva posición', min: 0, step: 1 }}
                  value={newLocation ?? ''}
                  onChange={handleManualLocation}
                  error={newLocation !== null && !Number.isInteger(newLocation)}
                  sx={{
                    width: 60,
                    height: 40,
                    borderRadius: 2,
                    borderWidth: 2,
                    borderColor: '#333333',
                    '& input': { textAlign: 'center', padding: '8px' },
                  }}
                />
              <Button
                disabled={newLocation === null || !Number.isInteger(newLocation)}
                onClick={() => handleLocateItem("custom", newLocation, column, id)}
                variant='contained'>Ok</Button>
            </div>
          </div>
          {newLocation !== null && !Number.isInteger(newLocation) && (
            <span className='text-red-600 text-sm'>La posición debe ser un número entero.</span>
          )}
        </div> 
        :
        <div
          onContextMenu={(event: React.MouseEvent<HTMLDivElement>) => {
            if (event) {
              event.preventDefault();
              if (event.button === 2) setShowItemOperations(true);
            }
          }}
          onClick={() => {
            handleSelect(column, id);
          }}
          
          className={"Item relative my-2 p-2 cursor-pointer"}
          ref={!isDraggable ? null : ref} 
          data-dragging={isDragging}>
          {isSelected && isSelectable &&
            <div className="absolute right-3 top-3 bg-red-600 w-6 h-6 text-slate-200 rounded-full flex items-center justify-center">
              <RemoveCircleOutline fontSize="small" />
            </div>
          }
          <NumericValueCard 
            cardName={capitalizeFirstLetterOfEachWord(storeName)}
            cardDetails={capitalizeFirstLetterOfEachWord(storeAddress)}
            numericValue={"$$$"}
            isSelected={isSelected}
          />
        </div>
      }
    </>
  );
}