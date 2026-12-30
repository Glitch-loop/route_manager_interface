// Libraries
import React, { useState, useMemo } from "react";

// Interfaces
import { IMapMarker } from "@/shared/components/MarkerMap/interfaces/interfaces";
import { LocationDTO } from "@/shared/dtos/LocationDTO";
import { MarkerGroup } from "@/app/route_administration/types/types";
import { generateUUIDv4 } from "@/shared/utils/ids/utils";
import { coordinates } from "@/shared/components/MarkerMap/types/types";

type MarkerHook = {
  existingMarkers: IMapMarker[];
  onHoverMarkerComponent: (location: LocationDTO) => React.ReactNode;
  onClickMarkerComponent: (location: LocationDTO) => React.ReactNode;
  searchingByCoords: boolean;
  hideSearchingByCoordsResult: boolean;
}

function createMarker(
  idMarker: string,
  location: LocationDTO, 
  color: string,
  markerGroup: MarkerGroup,
  onHoverMarkerComponent: (location: LocationDTO) => React.ReactNode,
  onClickMarkerComponent: (location: LocationDTO) => React.ReactNode,
): IMapMarker {
  const { id_location, latitude, longitude } = location;
  return {
      id_marker: idMarker, // Unique ID for hovered store marker
      id_item: id_location,
      id_group: markerGroup,
      color_item: color, // Default color
      latitude: latitude,
      longitude: longitude,
      hoverComponent: onHoverMarkerComponent(location),
      clickComponent: onClickMarkerComponent(location)
  }
}


export function  useMarker({
  existingMarkers,
  onHoverMarkerComponent,
  onClickMarkerComponent,
  searchingByCoords,
  hideSearchingByCoordsResult,
}: MarkerHook) {
  const [selectedCoordinate, setSelectedCoordinate] = useState<coordinates|null>(null);

  const [hoveredStore, setHoveredStore] = useState<LocationDTO | null>(null);
  const [searchedStore, setSearchedStore] = useState<LocationDTO | null>(null);
  
  const [searchByCoords, setSearchingByCoords] = useState<boolean>(searchingByCoords);
  const [hideSearchByCoordsResult, setHideSearchByCoordsResult] = useState<boolean>(hideSearchingByCoordsResult);
  const [locationFoundByCoords, setSLocationFoundByCoords] = useState<LocationDTO[]>([]);


  const markers = useMemo<IMapMarker[]>(() => {
    const markers:IMapMarker[] = [...existingMarkers];
    const existingMarkersMap: Map<string, IMapMarker> = new Map<string, IMapMarker>(
      existingMarkers.map((marker) => [marker.id_item, marker])
    );

    /**
     * Creating priority markers
     * 
     * Priority markers are those ones that must be higlighed beacuse user actions,
     * so it may be printed in the map but because they are result of an action
     * they must be showed in a different way.
    */
    if (hoveredStore !== null) {
      markers.push(createMarker(
        generateUUIDv4(),
        hoveredStore,
        "#FF8C00",
        "searchbar-hovered-coord",
        onHoverMarkerComponent,
        onClickMarkerComponent
      ));
    }

    if (searchedStore !== null) {
      markers.push(createMarker(
        generateUUIDv4(),
        searchedStore,
        "#bd2cb6",
        "searchbar-hovered-coord",
        onHoverMarkerComponent,
        onClickMarkerComponent
      ));
    }

    /**
     * Creating common markers
     * 
     * They are those markers that don't need to be highlighted because user actions,
     * if they are already printed, then it doesn't need to be changed in another color.
    */
    if(searchByCoords && !hideSearchByCoordsResult) {
      locationFoundByCoords.forEach((locationFound: LocationDTO) => {
        const { id_location } = locationFound;
        if (existingMarkersMap.has(id_location)) return;
        markers.push(createMarker(
          generateUUIDv4(),
          locationFound,
          "#3713da",
          "store-found-by-coords",
          onHoverMarkerComponent,
          onClickMarkerComponent
        ));
      });
    }

    if (selectedCoordinate) {
      if (searchByCoords && !hideSearchByCoordsResult) {
        const { Lat, Lng } = selectedCoordinate;
        const markerGroup: MarkerGroup = "pivot-coord-search";
        markers.push({
          id_marker: generateUUIDv4(), // Unique ID for store found by coordinates
          id_item: generateUUIDv4(),
          id_group: markerGroup,
          color_item: "#dc3d35", // Default color
          latitude: Lat.toString(),
          longitude: Lng.toString(),
          hoverComponent: <span>Click para cancelar busqueda</span>,
          clickComponent: null,
        });
      }
    }

    return markers;
  }, [
    existingMarkers,
    locationFoundByCoords,
    onHoverMarkerComponent,
    onClickMarkerComponent,
    hoveredStore,
    searchedStore,
    hideSearchByCoordsResult,
    searchByCoords,
    selectedCoordinate,
  ]);

  const handleSetMarkerType = (
    markerType: MarkerGroup, 
    locations: LocationDTO[] | null
  ) => {
    switch (markerType) {
      case "pivot-coord-search":
        /* Do nothing */
        break;
      case "searchbar-hovered-coord":
        if(locations === null) setHoveredStore(locations);
        else {
          const location: LocationDTO|undefined = locations.at(0)
          if (location) setHoveredStore(location);
        }
        break;
      case "searchbar-searched-store":
        if(locations === null) setSearchedStore(locations);
        else {
          const location: LocationDTO|undefined = locations.at(0)
          if (location) setSearchedStore(location);
        }
        break;
      case "store-found-by-coords":
        if (locations === null) setSLocationFoundByCoords([]);
        else setSLocationFoundByCoords(locations)
        break;
      
    }
  }

  const handleStoresFoundByCoords = (storesFound: LocationDTO[]) => {
    setSLocationFoundByCoords(storesFound);
  }

  const handleHideSearchingByCoordsResult = () => {
    setHideSearchByCoordsResult(!hideSearchByCoordsResult);
  }

  const handleActivateSearchingByCoords = () => {
    setSearchingByCoords(!searchByCoords)
  } 

  const handleSelectCoordinates = (selectedCoordinate: coordinates|null) => {
    setSelectedCoordinate(selectedCoordinate);
  }

  return {
    searchByCoords,
    hideSearchByCoordsResult,
    selectedCoordinate,
    handleSetMarkerType,
    handleStoresFoundByCoords,
    handleActivateSearchingByCoords,
    handleSelectCoordinates,
    handleHideSearchingByCoordsResult,
    markers
  }
}