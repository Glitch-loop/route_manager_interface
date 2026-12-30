import React, { useState, useEffect, useRef } from 'react';
import { Dayjs } from "dayjs";
import { move } from '@dnd-kit/helpers';
import { DragDropProvider } from '@dnd-kit/react';

// DTOs
import { RouteDTO } from "@/shared/dtos/RouteDTO";
import { RouteDayDTO } from "@/shared/dtos/RouteDayDTO";
import { LocationDTO } from "@/shared/dtos/LocationDTO";
import { RouteDayLocationDTO } from "@/shared/dtos/RouteDayLocationDTO";
import { RouteTransactionDTO } from "@/shared/dtos/RouteTransactionDTO";

// Types
import { 
  SortableLocationType, 
  RouteDayActionStateType 
} from '@/app/route_administration/components/SortableContainer/Types/types';
import { 
  RouteDayEffect, 
} from "@/shared/hooks/route-day-location-map/types/types";

// UI components
import { Button } from "@mui/material";
import {Column} from '@/app/route_administration/components/SortableContainer/Column';
import { Item } from '@/app/route_administration/components/SortableContainer/Item';
import RangeDateSelection from "@/shared/components/RangeDateSelection/RangeDateSelection";

// Utils
import { generateUUIDv4 } from "@/shared/utils/ids/utils";
import { getNameOfRouteDay, getRouteDayFromRoutesList } from "@/shared/utils/routes/utils";
import { getRouteDayEffect } from '@/shared/hooks/route-day-location-map/utils/utils';

type RouteDayContainerProps = {
  selectedRouteDays:Map<string, RouteDayDTO>; // id route day, compact information of location for sorting.
  locationMap: Map<string, LocationDTO>; // id location, locationDTO.
  routes: RouteDTO[];
  routeDayEffects: Map<string, RouteDayEffect>,
  onChangeRouteDayEffect: (routeDayId: string, routeDayEffect: RouteDayEffect) => void,
  onChangeRouteDayOrder: (newOrder: Map<string, RouteDayDTO>) => void;
  onCloseRouteDay: (routeDayId: string) => void;
  onSaveRouteModification: (routeDayId: string, routeDayLocations: RouteDayLocationDTO[]) => void;

};

// Auxiliars functions
function getRouteDayActionState(idRouteDay: string, routeActionStatesMap: Map<string, RouteDayActionStateType>): RouteDayActionStateType {
  const actionStates = routeActionStatesMap.get(idRouteDay)
  if (actionStates === undefined) {
    throw new Error(`Route day with id ${idRouteDay} doesn't have its action state.`)
  } 
  return actionStates;
}

export default function ColumnsContainer({
  selectedRouteDays,
  locationMap,
  routes,
  routeDayEffects,
  onChangeRouteDayEffect,
  onChangeRouteDayOrder,
  onCloseRouteDay,
  onSaveRouteModification
}: RouteDayContainerProps) {
  // --Use states--
  // Related to route organization
  const [routeDaysInModification, setRouteDaysInModification] 
    = useState<Record<string, SortableLocationType[]>>({});
  const [selectedRouteDayLocationMap, setSelectedRouteDayLocationMap] 
  = useState<Map<string, Set<string>>>(new Map<string, Set<string>>());
  const [routeDayActionStateMap, setRouteDayActionStateMap] 
    = useState<Map<string, RouteDayActionStateType>>(new Map<string, RouteDayActionStateType>());
  const [hoveredStore, setHoveredStore] = useState<LocationDTO | null>(null);
  const [locationSelected, setLocationSelected] = useState<string|null>(null);

  // While dragging, the internal state changes on every "over" event. Syncing each one with
  // the parent makes it send back stale orders that overwrite the ongoing drag.
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);

  // Related to route transactions
  const [startDateSelected, setStartDateSelected] = useState<Dayjs | null>(null);
  const [endDateSelected, setEndDateSelected] = useState<Dayjs | null>(null);

  // -- Refs --
  const locationRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // -- Use effects --
  // Synchronize state: transform selectedRouteDays to sortable format (INITIAL LOAD ONLY)
  useEffect(() => {
    // Ignore parent echoes while a drag is in progress.
    if (isDraggingRef.current) return;
    const newRouteDaysInModification: Record<string, SortableLocationType[]> = {};

    // Transform to sortable format
    selectedRouteDays.forEach((routeDay: RouteDayDTO) => {
      const { id_route_day, locations } = routeDay;
      newRouteDaysInModification[id_route_day] = locations.map((loc: RouteDayLocationDTO) => {
        return {
          ...loc,
          id: loc.id_route_day_store,
        }
      });
    });

    // Update internal state - DO NOT call onChangeRouteDayOrder here.
    // When the incoming data is just the echo of the internal state (the drag-and-drop
    // sync below pushes it to the parent), keep the previous references so an ongoing
    // drag operation is not interrupted by a rebuilt list.
    setRouteDaysInModification((prev) => {
      const sameLocations = (a: SortableLocationType[], b: SortableLocationType[]) =>
        a.length === b.length &&
        a.every((item, i) => item.id_route_day_store === b[i].id_route_day_store);

      const newKeys = Object.keys(newRouteDaysInModification);
      const prevKeys = Object.keys(prev);
      if (
        newKeys.length === prevKeys.length &&
        newKeys.every((key) => prev[key] !== undefined && sameLocations(prev[key], newRouteDaysInModification[key]))
      ) {
        return prev;
      }
      return newRouteDaysInModification;
    });

    // Setting action for the route day.
    setRouteDayActionStateMap((prev) => {
      const newRouteDayActionsMap: Map<string, RouteDayActionStateType>
        = new Map<string, RouteDayActionStateType>();

      selectedRouteDays.forEach((routeDay) => {
        const { id_route_day } = routeDay;
        if (!prev.has(id_route_day)) {
          newRouteDayActionsMap.set(id_route_day, {
            isEditable: false,
            isDeletedMode: false
          })
        } else {
          newRouteDayActionsMap.set(id_route_day, { ...prev.get(id_route_day)! });
        }
      });
      return newRouteDayActionsMap;
    });
  }, [selectedRouteDays]);

  // Handle drag-and-drop changes ONLY - sync back to parent
  useEffect(() => {
    if (isDragging) return;
    // Create a reference to compare with selectedRouteDays
    // Only sync if internal state has changed from drag operations
    let hasChanged = false;
    
    Object.entries(routeDaysInModification).forEach(([idRouteDay, routeDayLocations]) => {
      if (selectedRouteDays.has(idRouteDay)) {
        const originalLocations = selectedRouteDays.get(idRouteDay)?.locations || [];
        // Check if the locations have changed
        if (originalLocations.length !== routeDayLocations.length) {
          hasChanged = true;
        } else {
          for (let i = 0; i < originalLocations.length; i++) {
            if (originalLocations[i].id_route_day_store !== routeDayLocations[i].id_route_day_store) {
              hasChanged = true;
              break;
            }
          }
        }
      }
    });

    // Only sync if something actually changed
    if (hasChanged) {
      const newOrderOfSelectedRouteDays = new Map<string, RouteDayDTO>(selectedRouteDays);
      Object.entries(routeDaysInModification).forEach(([idRouteDay, routeDayLocations]) => {
        if (newOrderOfSelectedRouteDays.has(idRouteDay)) {
          const currentRouteDay: RouteDayDTO = newOrderOfSelectedRouteDays.get(idRouteDay)!;
          newOrderOfSelectedRouteDays.set(
            idRouteDay,
            {
              ...currentRouteDay,
              locations: routeDayLocations as RouteDayLocationDTO[]
            }
          );
        }
      });
      onChangeRouteDayOrder(newOrderOfSelectedRouteDays);
    }
  }, [routeDaysInModification, isDragging]);

  // Sync location selection from routeDayEffects whenever they change
  useEffect(() => {
    // Find any route day with a selected location
    let selectedId: string | null = null;
    
    routeDayEffects.forEach((effect) => {
      if (effect.selectedLocation !== undefined) {
        selectedId = effect.selectedLocation;
      }
    });
    
    setLocationSelected(selectedId);
  }, [routeDayEffects]);

  // --Handlers--
  const handleDateRangeChange = (start: Dayjs | null, end: Dayjs | null) => {
    setStartDateSelected(start);
    setEndDateSelected(end);
  };

  const handleApplyDateRange = (
    startDate: Dayjs | null,
    endDate: Dayjs | null,
  ) => {
    if (startDate && endDate) {
      // const allStoreIds = Object.values(routeDaysInModification)
      //   .flat()
      //   .map((store) => store.id_location);
      // onRequireRouteTransactions(
      //   startDate.toDate(),
      //   endDate.toDate(),
      //   allStoreIds,
      // );
    }
  };

  /**
   * Save route modification for a specific route day.
   */
  const handleSaveRouteModification = async (idRouteDay: string) => {
    const storesInRouteDay = routeDaysInModification[idRouteDay];
    // return
    if (!storesInRouteDay) return;

    const updatedStoresInRouteDay:SortableLocationType[] = storesInRouteDay.map((store, index) => ({
      ...store,
      position_in_route: index,
    }));

    await onSaveRouteModification(idRouteDay, updatedStoresInRouteDay);
  };

  const handleModifyActionState = (idRouteDay: string, newState: RouteDayActionStateType) => {
    if (routeDayActionStateMap.has(idRouteDay)) {
      if (routeDayActionStateMap.get(idRouteDay)!.isDeletedMode 
      !== newState.isDeletedMode) {
        // If user change the delete mode, then restart items selected.
        setSelectedRouteDayLocationMap((prev) => {
          prev.delete(idRouteDay);
          return new Map<string, Set<string>>(prev);
        });
      }
    }
    setRouteDayActionStateMap((prev) => (new Map<string, RouteDayActionStateType>(prev.set(idRouteDay, newState))));
  }

  /**
   * Remove stores from a route day by their id_route_day_store.
   */
  const handleRemoveStores = (idRouteDay: string) => {
    if(selectedRouteDayLocationMap.has(idRouteDay)) {
      const idsToRemove:Set<string> = selectedRouteDayLocationMap.get(idRouteDay)!
      setRouteDaysInModification((prev) => {
        const sortableLocations  = prev[idRouteDay];
        prev[idRouteDay] = sortableLocations.filter((location) => 
          !idsToRemove.has(location.id_route_day_store))
        return {...prev};
      });
    }
  };

  /**
   * Add a new store to a route day.
   * Creates a new RouteDayLocationDTO entry with the next position in route.
   */
  const handleAddStore = (idRouteDay: string, idStore: string) => {
    if(routeDaysInModification[idRouteDay] !== undefined) {
      // Check if store is not already in this route day
      const currentLocations = routeDaysInModification[idRouteDay] || [];
  
      // Get store details from locationMap
      const store = locationMap.get(idStore);
      if (!store) {
        console.error(`Store ${idStore} not found in locationMap`);
        return;
      }
  
      // Create new RouteDayLocationDTO
      const newPosition = currentLocations.length;
      const newRouteDayLocation: RouteDayLocationDTO = {
        id_route_day_store: generateUUIDv4(), // Generate unique ID for new entry
        position_in_route: newPosition,
        id_route_day: idRouteDay,
        id_location: idStore,
      };
  
      // Convert to SortableLocationType and add to state
      const sortableLocation: SortableLocationType = {
        ...newRouteDayLocation,
        id: newRouteDayLocation.id_route_day_store,
      };
  
      setRouteDaysInModification((prev) => {
        const updated = { ...prev };
        updated[idRouteDay] = [...(updated[idRouteDay] || []), sortableLocation];
        return updated;
      });

    }
  };

  const handleSelectRouteDayLocation = (idRouteDay: string, idRouteDayLocation: string) => {
    /*
      Rules:
      1. If the item is not in the data structure then the user has selected it.
      2. If the items is already in the structure then the user is unselected it.
    */
    if (routeDayActionStateMap.has(idRouteDay)) {
      const routeDayActionState = routeDayActionStateMap.get(idRouteDay)!
      const { isDeletedMode } = routeDayActionState;
      if (isDeletedMode) {
        if(selectedRouteDayLocationMap.has(idRouteDay)) {
          const idRouteDayLocationsSet:Set<string> =  selectedRouteDayLocationMap.get(idRouteDay)!;
    
          if (idRouteDayLocationsSet.has(idRouteDayLocation)) {
            idRouteDayLocationsSet.delete(idRouteDayLocation);
          } else {
            idRouteDayLocationsSet.add(idRouteDayLocation);
          }
        } else {
          // Represents when the user is starting the process for selecting route day locations.
          selectedRouteDayLocationMap.set(idRouteDay, new Set<string>());
          selectedRouteDayLocationMap.get(idRouteDay)!.add(idRouteDayLocation)
        }
        setSelectedRouteDayLocationMap(new Map<string, Set<string>>(selectedRouteDayLocationMap));
      }
    }

    // Secondary, if the user clicks on a location in the route day, update the selected location in effects
    const effects = getRouteDayEffect(idRouteDay, routeDayEffects);
    
    if (idRouteDayLocation === locationSelected) { 
      setLocationSelected(null)
      onChangeRouteDayEffect(idRouteDay, {...effects, selectedLocation: undefined });
    } else { 
      setLocationSelected(idRouteDayLocation);
      onChangeRouteDayEffect(idRouteDay, {...effects, selectedLocation: idRouteDayLocation });
    }
  }

  const handleSelectAllRouteDayLocations = (idRouteDay: string, isSelectAll: boolean) => {
    setSelectedRouteDayLocationMap((prev) => {
      if(isSelectAll) {
        if(routeDaysInModification[idRouteDay] !== undefined) {
          const routDayLocationsSet:Set<string> = new Set<string>();
          const routeDayLocations = routeDaysInModification[idRouteDay];

          routeDayLocations.forEach((loc) => {
            routDayLocationsSet.add(loc.id);
          });

          prev.set(idRouteDay, routDayLocationsSet); 
        }
      } else {
        prev.set(idRouteDay, new Set<string>()); 
      }
      return new Map<string, Set<string>>(prev);
    });
  }

  /**
   * Reset modifications for a specific route day back to original state from routes.
   */
  const handleResetRouteModification = (idRouteDay: string) => {
    const originalRouteDay: RouteDayDTO | null = getRouteDayFromRoutesList(
      routes,
      idRouteDay,
    );

    if (originalRouteDay) {      
      const { locations } = originalRouteDay;
      setRouteDaysInModification((prev) => {
        prev[idRouteDay] = locations.map(location => ({
          ...location,
          id: location.id_route_day_store
        })) as SortableLocationType[];
        return {...prev}
      })
    }
  };

  const handleCloseRouteModification = (idRouteDay: string) => {
    setSelectedRouteDayLocationMap((prev) => {
      prev.delete(idRouteDay);
      return new Map<string, Set<string>>(prev);
    });

    setRouteDaysInModification((prev) => {
      delete prev[idRouteDay];
      return prev;
    });

    onCloseRouteDay(idRouteDay);
  }

  const handleLocateStore = (position: "first" | "last" | "custom", place: number|null, idRouteDay: string, idRouteDayLocation: string) => {
    if (position === "custom" && (place === null || !Number.isInteger(place) || place < 0)) {
      console.error("Invalid route position:", place);
      return;
    }

    setRouteDaysInModification((prev) => {
      const locations = prev[idRouteDay];
      if (!locations) {
        console.error(`Route day ${idRouteDay} was not found.`);
        return prev;
      }

      const currentIndex = locations.findIndex((location) => location.id_route_day_store === idRouteDayLocation);
      if (currentIndex === -1) {
        console.error(`Location ${idRouteDayLocation} was not found in route day ${idRouteDay}.`);
        return prev;
      }

      const targetIndex = position === "custom" && place !== null
        ? Math.max(0, Math.min(place - 1, locations.length - 1))
        : position === "first" ? 0 : locations.length - 1;
      if (currentIndex === targetIndex) return prev;

      const reordered = [...locations];
      const [movedLocation] = reordered.splice(currentIndex, 1);
      reordered.splice(targetIndex, 0, movedLocation);

      return {
        ...prev,
        [idRouteDay]: reordered.map((location, index) => ({ ...location, position_in_route: index })),
      };
    });
  }

  return (
  <div className="w-full h-full bg-system-secondary-background flex flex-row p-2">
    <div className="flex basis-1/5 items-center flex-col shrink-0  bg-system-third-background p-1 rounded-lg gap-2">
      <h2 className="text-lg md:text-xl font-bold mb-4">
        Administración de días en ruta
      </h2>
      <RangeDateSelection
        initialDirection="before"
        initialSelectedRange="0week"
        onRangeChange={handleDateRangeChange}
      />
      <div className="flex flex-col justify-center items-center w-full gap-2">
        <span className="text-base font-bold">Fechas seleccionadas:</span>
        <div className="flex flex-row justify-center">
          <span>
            {startDateSelected
              ? startDateSelected.format("DD/MM/YYYY")
              : "N/A"}
          </span>
          <span className="mx-2">-</span>
          <span>
            {endDateSelected ? endDateSelected.format("DD/MM/YYYY") : "N/A"}
          </span>
        </div>
        <Button
          variant="contained"
          color="primary"
          size="small"
          onClick={() =>
            handleApplyDateRange(startDateSelected, endDateSelected)
          }
        >
          Aplicar fechas
        </Button>
      </div>
    </div>
      <DragDropProvider
        onDragStart={() => {
          isDraggingRef.current = true;
          setIsDragging(true);
        }}
        onDragEnd={() => {
          isDraggingRef.current = false;
          setIsDragging(false);
        }}
        onDragOver={(event) => {
          setRouteDaysInModification((items:Record<string, SortableLocationType[]>) => 
            { return {...move(items, event)}; }
          );
        }}
      >
      <div className="Root overflow-auto ml-2 p-2 flex flex-row w-full bg-system-third-background rounded-lg gap-2">        
        {
          Object.entries(routeDaysInModification).map(([column, items]) => {
            // The internal state is synchronized from selectedRouteDays in an effect, so
            // for one render it can still contain a route day that was already closed
            // (its effects are gone). Skip it until the state catches up.
            if (!selectedRouteDays.has(column) || !routeDayEffects.has(column)) return null;
            const currentRouteDayEffect:RouteDayEffect = getRouteDayEffect(column, routeDayEffects);
            const routeDayActionState:RouteDayActionStateType = getRouteDayActionState(column, routeDayActionStateMap)
            const selectedRouteDayLocationSet:Set<string>|undefined = 
              selectedRouteDayLocationMap.get(column);
            const {isEditable, isDeletedMode} = routeDayActionState;
            
            return (
              <Column 
                key={column} 
                id={column} 
                routeName={ getNameOfRouteDay(routes, column) }
                clientsInRoute={ items }
                routeDayActionState={routeDayActionState}
                routeDayEffect={currentRouteDayEffect}
                selectedRouteDayLocations={selectedRouteDayLocationSet ? selectedRouteDayLocationSet : new Set<string>()}
                onSaveRouteModification={handleSaveRouteModification}
                onChangeRouteDayActionState={handleModifyActionState}
                onChangeRouteDayEffect={onChangeRouteDayEffect}
                onRemoveStores={handleRemoveStores}
                onResetRouteModification={handleResetRouteModification}
                onCancelRouteModification={handleCloseRouteModification}
                onSelectAll={handleSelectAllRouteDayLocations}
                onAddStore={handleAddStore}
                availableStores={locationMap}
                onHoverStore={setHoveredStore}
                >
              <div className="overflow-auto">

                {items.map((sortableItem, index) => {
                  let isSelected: boolean = false;
                  const { id_location, id } = sortableItem;
                  const locationData = locationMap.get(id_location);
                  
                  if(isDeletedMode) {
                    // In delete mode, check if item is selected for deletion
                    if (selectedRouteDayLocationSet === undefined) 
                      isSelected = false;
                    else
                      isSelected = selectedRouteDayLocationSet.has(id);
                  } else {
                    // In normal mode, check if this is the selected location in the route day effect
                    isSelected = currentRouteDayEffect.selectedLocation === id;
                  }
                  return (
                    <div
                      key={sortableItem.id}
                      ref={(element) => {
                        if (element) {
                          locationRefs.current.set(sortableItem.id, element);
                        } else {
                          locationRefs.current.delete(sortableItem.id);
                        }
                      }}
                    >
                      <Item 
                        key={sortableItem.id} 
                        id={sortableItem.id} 
                        index={index} 
                        column={column} 
                        locationData={locationData}
                        onSelectItem={handleSelectRouteDayLocation}
                        onLocateItem={isEditable && !isDeletedMode ? handleLocateStore : undefined}
                        isDraggable={isEditable}
                        isSelectable={isDeletedMode}
                        isSelected={isSelected}/>
                    </div>
                  )
                })}
              </div>
            </Column>
            )
          })
        }
      </div>
    </DragDropProvider>
  </div>
  );
}