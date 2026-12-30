import { IMapMarker } from "@/shared/components/MarkerMap/interfaces/interfaces";
import { generateUUIDv4 } from "@/shared/utils/ids/utils";
import { useCallback, useState } from "react";



export default function useGenericMarker() {
  const [markers, setMarkers] = useState<IMapMarker[]>([]);

  const handleCreateMarker = useCallback((
    idItem: string,
    color: string,
    markerGroup: string,
    latitude: string,
    longitude: string,
    onHoverMarkerComponent: (idItem: string) => React.ReactNode,
    onClickMarkerComponent: (idItme: string) => React.ReactNode,
    idMarker?: string,
  ): void => {
    const newMarker: IMapMarker = {
      id_marker: idMarker ?? generateUUIDv4(),
      id_item: idItem,
      hoverComponent: onHoverMarkerComponent(idItem),
      clickComponent: onClickMarkerComponent(idItem),
      color_item: color,
      id_group: markerGroup,
      latitude: latitude,
      longitude: longitude,
    }

    setMarkers((prev) => [...prev, newMarker]);
  }, []);

  const handleDeleteMarker = useCallback((
    idToDelete: string,
    idType: "id-marker"|"id-item"|"id-group"
  ): void => {
    setMarkers((prev) => {
      return prev.filter((marker) => {
        const { id_marker, id_item, id_group } = marker;
        if (idType === "id-item")  return id_item !== idToDelete;
        else if (idType === "id-group") return id_group !== idToDelete;
        else return id_marker !== idToDelete
      })
    })
  }, []);

  const handleUpdateMarker = (
    idMarker: string,
    markerToUpdate: Partial<Omit<IMapMarker, 'id_marker'|'id_item'>>  
  ): void => {
    const definedUpdates: Partial<Omit<IMapMarker, 'id_marker'|'id_item'>> = Object.fromEntries(
      Object.entries(markerToUpdate).filter(([, value]) => value !== undefined)
    );

    setMarkers((prev) => prev.map((marker) =>
      marker.id_marker === idMarker
        ? { ...marker, ...definedUpdates, id_marker: marker.id_marker, id_item: marker.id_item }
        : marker
    ));
  }

  return {
    markers,
    handleCreateMarker,
    handleDeleteMarker,
    handleUpdateMarker
  }
}