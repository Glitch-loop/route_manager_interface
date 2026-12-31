import StoreDTO from "@/application/dto/StoreDTO";
import { coordinates } from "@/shared/components/MarkerMap/types/types";

/**
 * Calculates the great-circle distance between two latitude/longitude points
 * using the Haversine formula and an Earth radius of 6,371 km.
 *
 * @param lat1 - First point's latitude in degrees.
 * @param lon1 - First point's longitude in degrees.
 * @param lat2 - Second point's latitude in degrees.
 * @param lon2 - Second point's longitude in degrees.
 * @returns Distance in kilometers.
 */
export function distanceBetweenTwoPoints(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in kilometers
  
  return distance;
}

/**
 * Filters stores to those within the given distance of a pivot location.
 *
 * Store coordinates are parsed from their latitude and longitude strings.
 * Stores whose parsed coordinates yield an invalid distance are excluded.
 *
 * @param pivotLocation - Center of the search, in latitude/longitude degrees.
 * @param stores - Stores to filter; `null` produces an empty array.
 * @param metersAround - Inclusive search radius in meters.
 * @returns Matching stores in their original order.
 */
export function findStoresAround(pivotLocation:coordinates, stores:StoreDTO[]|null, metersAround:number):StoreDTO[] {
    let storesToShow:StoreDTO[] = [];

    if (pivotLocation !== null && stores !== null) {
        const kmRange = metersAround / 1000; // Convert meters to kilometers
        
        storesToShow = stores.filter((store) => {
            // distanceBetweenTwoPoints returns distance in kilometers
            const distanceInKm:number = distanceBetweenTwoPoints(
                parseFloat(store.latitude),
                parseFloat(store.longitude),
                pivotLocation.Lat,
                pivotLocation.Lng
            );

            return distanceInKm <= kmRange;
        });
        
    } else {
        storesToShow = [];
    }

    return storesToShow;
}