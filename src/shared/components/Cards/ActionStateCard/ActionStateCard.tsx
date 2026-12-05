// Libraries
import React from "react";

type ActionStateCardProp<T> = {
  idItem: string;
  cardName: string;
  cardDetails: string;
  onSelect: (idWorkDay: string) => void;
  itemState?: T;
  iconStateMap?: Map<T, React.ReactNode>;
  cardColor?: string;
}

function getIconState<T>(currentState: T, iconState:Map<T, React.ReactNode>):React.ReactNode|null {
  const icon: React.ReactNode|undefined = iconState.get(currentState);
  if (icon) return icon;
  return null;
}

export default function ActionStateCard<T>({
  idItem,
  cardName,
  cardDetails,
  onSelect,
  itemState,
  iconStateMap,
  cardColor
}: ActionStateCardProp<T>) {
  return (
    <div
      onClick={() => onSelect(idItem)} 
      className="relative w-full items-center justify-between flex flex-col text-black bg-system-primary-background rounded-lg shadow-md transition duration-200 hover:bg-system-third-background hover:shadow-lg motion-safe:hover:-translate-y-1 cursor-pointer ">
      { cardColor &&
        <div className={`flex h-3 w-full ${cardColor} rounded-t-lg`} />
      }
        <div className={"flex flex-row"}>
          <h2 className={"text-lg font-bold whitespace-pre-line"}>{cardName}</h2>
          { itemState && iconStateMap &&
            <div className="flex basis-1/12">
              {getIconState(itemState, iconStateMap)}
            </div>
          }
        </div>
        <p className="flex text-sm ">{cardDetails}</p>
    </div>
  );
}