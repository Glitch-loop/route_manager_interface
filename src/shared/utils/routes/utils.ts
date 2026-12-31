import { RouteDTO } from "@/shared/dtos/RouteDTO";
import { RouteDayDTO } from "@/shared/dtos/RouteDayDTO";
import { DAYS } from "@/shared/constants/Days";
import { StorePositionInRouteType } from "@/shared/types/types";

/**
 * Finds the first route day with the given ID across the supplied routes.
 *
 * @returns The matching route day, or `null` if it is not present.
 */
export function getRouteDayFromRoutesList(
  routes: RouteDTO[],
  idRouteDayToFind: string,
): RouteDayDTO | null {
  for (const route of routes) {
    const { route_day } = route;

    const routeDayFound: RouteDayDTO | undefined = route_day.find(
      (routeDay) => routeDay.id_route_day === idRouteDayToFind
    );

    if (routeDayFound !== undefined) {
      return routeDayFound;
    }
  }
  return null;
}

/**
 * Finds the first route containing the specified route day.
 *
 * @returns The owning route, or `null` if no route contains the ID.
 */
export function getRouteWhereRouteDayBelongs(
  routes: RouteDTO[],
  idRouteDayToFind: string,
): RouteDTO | null {
  for (const route of routes) {
    const { route_day } = route;
    for (const routeDay of route_day) {
      const { id_route_day } = routeDay;
      if (id_route_day === idRouteDayToFind) {
        return route;
      }
    }
  }
  return null;
}

/**
 * Indexes route days by ID. If an ID occurs more than once, the last entry wins.
 *
 * @returns A map from route-day ID to the original route-day object.
 */
export function createMapOfRouteDay(
  routes: RouteDTO[],
): Map<string, RouteDayDTO> {
  const map = new Map<string, RouteDayDTO>();
  for (const route of routes) {
    const { route_day } = route;
    for (const routeDay of route_day) {
      map.set(routeDay.id_route_day, routeDay);
    }
  }
  return map;
}

/**
 * Groups route-day positions by location ID across all supplied routes.
 *
 * A location can have multiple entries. An unknown day ID produces an empty
 * day name; entries retain their original route and location traversal order.
 *
 * @returns A map from location ID to its route-day positions.
 */
export function createMapStoresInRouteDay(
  routes: RouteDTO[],
): Map<string, StorePositionInRouteType[]> {
  const map = new Map<string, StorePositionInRouteType[]>(); // id_location -> array of StorePositionInRouteType

  for (const route of routes) {
    const { route_day } = route;
    for (const routeDay of route_day) {
      for (const routeDayLocation of routeDay.locations) {
        if (!map.has(routeDayLocation.id_location)) {
          map.set(routeDayLocation.id_location, []);
        }
        map.get(routeDayLocation.id_location)?.push({
          idRoute: route.id_route,
          routeName: route.route_name,
          idRouteDay: routeDay.id_route_day,
          position: routeDayLocation.position_in_route,
          dayName: DAYS[routeDay.id_day]?.day_name ?? '',
          idDay: routeDay.id_day,
          idStore: routeDayLocation.id_location,
          idRouteDayStore: routeDayLocation.id_route_day_store,
        });
      }
    }
  }
  return map;
}

/**
 * Builds a route-day label from the owning route name and, when known, day name.
 *
 * @returns `"<route> - <day>"`, the route name when the day is unknown, or
 * `"Día no encontrado"` when the route day is not found.
 */
export function getNameOfRouteDay(
  routes: RouteDTO[],
  idRouteDayToFind: string,
): string {
  let routeName:string = "Día no encontrado";
  const foundRoute: RouteDTO|null = getRouteWhereRouteDayBelongs(routes, idRouteDayToFind);
  const foundRouteDay: RouteDayDTO|null = getRouteDayFromRoutesList(routes, idRouteDayToFind);
  
  if (foundRoute !== null) {
    const { route_name } = foundRoute;
    routeName = route_name;

    if (foundRouteDay !== null) {
      const { id_day } = foundRouteDay;
      const dayInfo = DAYS[id_day];

      if (dayInfo) {
        routeName += ` - ${dayInfo.day_name}`;
      }
    }
  }

  return routeName;
}