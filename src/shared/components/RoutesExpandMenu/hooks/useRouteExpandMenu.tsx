// Libraries
import { useState } from "react"


export default function useRouteExpandMenu() {
  const [routeMenuAnchor, setRouteMenuAnchor] = useState<HTMLElement | null>(null);
  const [checkedRouteDays, setCheckedRouteDays] 
    = useState<Record<string, boolean>>({});

  const handleMenuAnchor = (element: HTMLElement|null):void => {
    setRouteMenuAnchor(element);
  }

  const getMenuAnchorState = ():boolean => { return Boolean(routeMenuAnchor); }

  const handleUnselectItem = (routeDayId: string):void => {
    setCheckedRouteDays((prev) => {
      const newCheckedDays = { ...prev };
      delete newCheckedDays[routeDayId];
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
      }
      return { ...prev };
    });
  }

  return {
    routeMenuAnchor,
    handleMenuAnchor,
    checkedRouteDays,
    handleSelectAll,
    handleUnselectItem,
    getMenuAnchorState,
    handleCleanSelection,
  }
}