// Librarues
import { useState } from "react";

type useCollpaseComponents<T> = {
  initialCollapseComponents: Iterable<readonly [T, boolean]>|undefined
}

export function useCollapseComponents<T>({ 
  initialCollapseComponents 
}: useCollpaseComponents<T>) {
  const [collpaseSectionsMap, setCollpaseSectionMap] 
    = useState<Map<T, boolean>>(new Map<T, boolean>(initialCollapseComponents));

  function handleSetCollpaseSection(
    idCollpaseSection: T,
    state: boolean
  ): void {
    console.log("Collpase id: ", idCollpaseSection)
    console.log("New state: ", state)

    setCollpaseSectionMap((prev) => { 
      return new Map(prev).set(idCollpaseSection, state);
    });
  }
  
  function handleGetCollapseSection(idCollpaseSection: T): boolean {
    const state: undefined|boolean = collpaseSectionsMap.get(idCollpaseSection);

    if (state === undefined) return true;
    else return state;
  }

  return {
    handleSetCollpaseSection,
    handleGetCollapseSection
  }

}
