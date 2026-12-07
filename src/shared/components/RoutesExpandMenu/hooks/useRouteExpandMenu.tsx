// Libraries
import { useState } from "react"

type UseRouteExpandMenuParams = {
  onNotifyParent: (routeDayId: string, state: boolean) => void;
}

export default function useRouteExpandMenu({
  onNotifyParent
}: UseRouteExpandMenuParams) {
  const [routeMenuAnchor, setRouteMenuAnchor] = useState<HTMLElement | null>(null);
  const [checkedRouteDays, setCheckedRouteDays] 
    = useState<Record<string, boolean>>({});

  const handleMenuAnchor = (element: HTMLElement|null):void => {
    setRouteMenuAnchor(element);
  }

  const getMenuAnchorState = ():boolean => { return Boolean(routeMenuAnchor); }

  const handleClickItem = (routeDayId: string): void => {
    setCheckedRouteDays((prev) => {
      const newCheckedDayState = { ...prev };
      const newState = newCheckedDayState[routeDayId];
      if (newState === undefined) {
        newCheckedDayState[routeDayId] = true;
      } else {
        newCheckedDayState[routeDayId] = !newState;
      }

      onNotifyParent(routeDayId, newCheckedDayState[routeDayId]);
      console.log("New state: ", newCheckedDayState)
      return newCheckedDayState;
    });
  }

  const handleSelectItem = (routeDayId: string): void => {
    setCheckedRouteDays((prev) => {
      const newCheckedDays = { ...prev };
      newCheckedDays[routeDayId] = true;
      onNotifyParent(routeDayId, newCheckedDays[routeDayId]);
      return newCheckedDays;
    });
  } 

  const handleUnselectItem = (routeDayId: string):void => {
    setCheckedRouteDays((prev) => {
      const newCheckedDays = { ...prev };
      delete newCheckedDays[routeDayId];
      onNotifyParent(routeDayId, false);
      return newCheckedDays;
    });
  }

  const handleCleanSelection = (): void => {
    applyOverAllSelection(false);
  }

  const handleSelectAll = (): void => {
    applyOverAllSelection(true);
  }

  // Auxiliar function
  const applyOverAllSelection = (state: boolean): void => {
    setCheckedRouteDays((prev) => {
      for (const [idRouteDay] of Object.entries(prev)) {
        prev[idRouteDay] = state;
        onNotifyParent(idRouteDay, state);
      }
      return { ...prev };
    });
  }

  return {
    routeMenuAnchor,
    handleMenuAnchor,
    checkedRouteDays,
    handleClickItem,
    handleSelectAll,
    handleSelectItem,
    handleUnselectItem,
    getMenuAnchorState,
    handleCleanSelection,
  }
}