// Libraries
import { useRef, useState } from "react"

type UseRouteExpandMenuParams = {
  onNotifyParent: (routeDayId: string, state: boolean) => void;
}

export default function useRouteExpandMenu({
  onNotifyParent
}: UseRouteExpandMenuParams) {
  const [routeMenuAnchor, setRouteMenuAnchor] = useState<HTMLElement | null>(null);
  const [checkedRouteDays, setCheckedRouteDays] 
    = useState<Record<string, boolean>>({});
  const checkedRouteDaysRef = useRef<Record<string, boolean>>({});

  const handleMenuAnchor = (element: HTMLElement|null):void => {
    setRouteMenuAnchor(element);
  }

  const getMenuAnchorState = ():boolean => { return Boolean(routeMenuAnchor); }

  const handleClickItem = (routeDayId: string): void => {
    const newState = !checkedRouteDaysRef.current[routeDayId];
    const newCheckedDays = { ...checkedRouteDaysRef.current, [routeDayId]: newState };
    checkedRouteDaysRef.current = newCheckedDays;
    setCheckedRouteDays(newCheckedDays);
    onNotifyParent(routeDayId, newState);
  }

  const handleSelectItem = (routeDayId: string): void => {
    const newCheckedDays = { ...checkedRouteDaysRef.current, [routeDayId]: true };
    checkedRouteDaysRef.current = newCheckedDays;
    setCheckedRouteDays(newCheckedDays);
  } 

  const handleUnselectItem = (routeDayId: string):void => {
    const newCheckedDays = { ...checkedRouteDaysRef.current };
    delete newCheckedDays[routeDayId];
    checkedRouteDaysRef.current = newCheckedDays;
    setCheckedRouteDays(newCheckedDays);
  }

  const handleCleanSelection = (): void => {
    applyOverAllSelection(false);
  }

  const handleSelectAll = (): void => {
    applyOverAllSelection(true);
  }

  // Auxiliar function
  const applyOverAllSelection = (state: boolean): void => {
    const ids = Object.keys(checkedRouteDaysRef.current);
    const newCheckedDays = { ...checkedRouteDaysRef.current };
    for (const idRouteDay of ids) {
      newCheckedDays[idRouteDay] = state;
    }
    checkedRouteDaysRef.current = newCheckedDays;
    setCheckedRouteDays(newCheckedDays);
    for (const idRouteDay of ids) {
      onNotifyParent(idRouteDay, state);
    }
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