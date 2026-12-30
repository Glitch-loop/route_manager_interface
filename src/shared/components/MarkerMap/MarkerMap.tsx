"use client";
// Libraries
import { useState, useEffect, useRef } from "react";
import { 
  APIProvider, 
  Map,  
  InfoWindow, 
  useMap, 
  MapMouseEvent,
  AdvancedMarker,
  Pin
} from "@vis.gl/react-google-maps";

// Components
import { IconButton, Tooltip } from "@mui/material";
import { ChatSharp, SpeakerNotesOff } from "@mui/icons-material";

// Types
import { coordinates } from "./types/types";

// Interfaces
import { IMapMarker } from "./interfaces/interfaces";

// Utils
import { 
  generateMarkerBorderColor, 
  generateMarkerCenterColor 
} from "@/shared/utils/styles/utils";
import { generateUUIDv4 } from "@/shared/utils/ids/utils";


interface MarkerMapProps {
  markers: IMapMarker[];
  idMarkerSelected: string | null;
  onSelectMarker: (markerClicked: IMapMarker | null) => void;
  onCoordSelected: (clickCoordinates: coordinates | IMapMarker | null) => void;
  isSelecting?: boolean | undefined;
  children?: React.ReactNode;
}

interface MapContentProps {
  markers: IMapMarker[];
  idMarkerSelected: string | null;
  onSelectMarker: (markerClicked: IMapMarker | null) => void;
  onCoordSelected: (clickCoordinates: MapMouseEvent | IMapMarker | null) => void;
}

const containerStyle = { width: "100%", height: "100%" };
const defaultCenter = { lat: 20.648043093256433, lng: -105.21612612535338 }; // Default: Mexico City
const MAP_ID = "marker-map";
const GOOGLE_MAPS_ID = process.env.NEXT_PUBLIC_GOOGLE_MAPS_ID || "default-map-id";

// Inner component that has access to the map instance
function MapContent({ 
  markers, 
  idMarkerSelected, 
  onSelectMarker, 
  onCoordSelected 
}: MapContentProps) {
  const map = useMap(MAP_ID);
  const [clickedMarker, setClickedMarker] = useState<IMapMarker | null>(null);
  const [hoveredMarker, setHoveredMarker] = useState<IMapMarker | null>(null);
  const hoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hideHoverTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [showCallout, setShowCallout] = useState(true);

  // Center map when selectedMarker prop changes
  useEffect(() => {
    if (idMarkerSelected && map) {
      const marker = markers.find(m => m.id_marker === idMarkerSelected);
      if (marker) {
        const lat = parseFloat(marker.latitude);
        const lng = parseFloat(marker.longitude);
        map.panTo({ lat, lng });
        setClickedMarker({
          ...marker,
          color_item: "#FF0000", // Fallback color
        });
      }
    }
  }, [idMarkerSelected, map]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      if (hideHoverTimerRef.current) clearTimeout(hideHoverTimerRef.current);
    };
  }, []);

  const handleMarkerClick = (marker: IMapMarker) => {
    // Close hover info window
    setHoveredMarker(null);
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }

    // Set clicked marker to show callout
    setClickedMarker(marker);
    onSelectMarker(marker);

    // Center map on clicked marker
    if (map) {
      const lat = parseFloat(marker.latitude);
      const lng = parseFloat(marker.longitude);
      // map.panTo({ lat, lng });
      map.moveCamera({ center: { lat, lng } });
    }

    onCoordSelected(marker);
  };

  const handleMouseOver = (marker: IMapMarker) => {
    // Clear any pending hide timer
    if (hideHoverTimerRef.current) {
      clearTimeout(hideHoverTimerRef.current);
      hideHoverTimerRef.current = null;
    }

    // Don't show hover if this marker is already clicked
    if (clickedMarker?.id_marker === marker.id_marker) return;

    // Delay showing hover InfoWindow
    hoverTimerRef.current = setTimeout(() => {
      setHoveredMarker(marker);
    }, 800);
  };

  const handleMouseOut = () => {
    // Clear the hover timer if user moves away before it fires
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }

    // Delay hiding the hover InfoWindow
    hideHoverTimerRef.current = setTimeout(() => {
      setHoveredMarker(null);
    }, 2000);
  };

  const handleCloseMarkerInfo = () => {
    setClickedMarker(null);
    onSelectMarker(null);
  }

  return (
    <>
      <div className="absolute z-30 bottom-7 left-3 flex flex-col">
        <Tooltip 
            title={showCallout ? "Ocultar panel de información" : "Mostrar panel de información"}
            placement="right"
            enterDelay={300}
            arrow>          
          <IconButton
            onClick={() => setShowCallout(!showCallout)}
            sx={{
                backgroundColor: '#F39C12',
                color: 'white',
                '&:hover': {
                    backgroundColor: '#ea950c',
                },
                width: 48,
                height: 48,
            }}>
              {showCallout ? <ChatSharp /> : <SpeakerNotesOff />}
          </IconButton>
        </Tooltip>
      </div>
      {markers.filter((marker) =>
        marker.id_marker !== idMarkerSelected || marker.id_marker !== clickedMarker?.id_marker
      ).map((marker) => (
        <AdvancedMarker
          key={marker.id_marker}
          position={{ lat: parseFloat(marker.latitude), lng: parseFloat(marker.longitude) }}
          onClick={() => handleMarkerClick(marker)}>
          <div
            onMouseEnter={() => handleMouseOver(marker)}
            onMouseLeave={handleMouseOut}>
            <Pin
              background={marker.color_item}
              borderColor={generateMarkerBorderColor(marker.color_item)}
              glyphColor={generateMarkerCenterColor(marker.color_item)} />
          </div>
        </AdvancedMarker>
      ))}

      { clickedMarker && idMarkerSelected !== null && (
        <AdvancedMarker
          key={clickedMarker.id_marker}
          position={{ lat: parseFloat(clickedMarker.latitude), lng: parseFloat(clickedMarker.longitude) }}
          onClick={() => handleMarkerClick(clickedMarker)}
        >
          <div
            onMouseEnter={() => handleMouseOver(clickedMarker)}
            onMouseLeave={handleMouseOut}>
            <Pin
              background={clickedMarker.color_item}
              borderColor={generateMarkerBorderColor(clickedMarker.color_item)}
              glyphColor={generateMarkerCenterColor(clickedMarker.color_item)} />
          </div>
        </AdvancedMarker>
      )}

      {/* Hover InfoWindow */}
      {hoveredMarker && clickedMarker?.id_marker !== hoveredMarker.id_marker && hoveredMarker.hoverComponent !== null && (
        <InfoWindow
          position={{ lat: parseFloat(hoveredMarker.latitude), lng: parseFloat(hoveredMarker.longitude) }}
          onCloseClick={() => setHoveredMarker(null)}
        >
          {hoveredMarker.hoverComponent}
        </InfoWindow>
      )}

      {/* Click InfoWindow (Callout) */}
      {clickedMarker && showCallout && clickedMarker.clickComponent !== null && (
        <InfoWindow
          position={{ lat: parseFloat(clickedMarker.latitude), lng: parseFloat(clickedMarker.longitude) }}
          onCloseClick={handleCloseMarkerInfo}
        >
          {clickedMarker.clickComponent}
        </InfoWindow>
      )}
    </>
  );
}

export default function MarkerMap({ 
  markers, 
  idMarkerSelected, 
  onSelectMarker, 
  onCoordSelected,
  isSelecting,
  children
}: MarkerMapProps) {

  const [selectedCoordinate, setSelectedCoordinate] = useState<coordinates | null>(null);

  useEffect(() => { 
    setSelectedCoordinate(null);
    onCoordSelected(null);
  }, [isSelecting])

  const handleCoordSelected = (clickCoordinates: MapMouseEvent | IMapMarker | null) => {
    if (clickCoordinates === null) {
      setSelectedCoordinate(null);
    } else {
      if (isSelecting) {
        if ("detail" in clickCoordinates) {
          if (clickCoordinates.detail.latLng !== null) {
            const coordinates = clickCoordinates.detail.latLng;
            const coords = { Lat: coordinates.lat, Lng: coordinates.lng };
            onCoordSelected(coords);
            setSelectedCoordinate(coords);
          }
        } else if ("id_marker" in clickCoordinates) {
          onCoordSelected(clickCoordinates);
        }
      } else {
        setSelectedCoordinate(null);
      }
    }
  }

  return (
    <APIProvider
      apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string}>
      <Map 
        id={MAP_ID}
        mapId={GOOGLE_MAPS_ID}
        style={containerStyle}
        defaultCenter={markers.length ? { lat: parseFloat(markers[0].latitude), lng: parseFloat(markers[0].longitude) } : defaultCenter}
        defaultZoom={13}
        onClick={handleCoordSelected}
        
      >
        <MapContent 
          markers={markers} 
          idMarkerSelected={idMarkerSelected} 
          onSelectMarker={onSelectMarker}
          onCoordSelected={handleCoordSelected} 
        />

        { isSelecting && selectedCoordinate !== null &&
          <AdvancedMarker
            key={generateUUIDv4()}
            position={{ lat: selectedCoordinate.Lat, lng: selectedCoordinate.Lng }}
            // onClick={() => handleMarkerClick(clickedMarker)}
            // onMouseOver={() => handleMouseOver(clickedMarker)}
          >
            <Pin
              background={"#dc3d35"}
              borderColor={generateMarkerBorderColor("#dc3d35")}
              glyphColor={generateMarkerCenterColor("#dc3d35")} />
          </AdvancedMarker>
        }
      { children }
      </Map>
    </APIProvider>
  );
}
