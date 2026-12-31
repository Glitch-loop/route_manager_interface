// Object values
import { Day } from '@/shared/value_objects/Day';
import { RouteDayStore } from '@/shared/value_objects/RouteDayStore';

// Entities
import { Route } from '@/shared/entities/Route';
import { RouteDay } from '@/shared/value_objects/RouteDay';

export abstract class RouteRepository {
  abstract insertRouteDays(idRoute: string, idDay: string): Promise<void>;
  abstract insertRouteDayStores(routeDayStores: RouteDayStore[]): Promise<void>;
  abstract deleteRouteDayStores(idRouteDay: string): Promise<void>;
  abstract listRoutesByUser(user: string): Promise<Route[]>;
  abstract listRoutes(): Promise<Route[]>;
  abstract retrieveRouteByIds(routeIds: string[]): Promise<Route[]>;
  abstract listRouteDaysByRoute(id_route: string): Promise<RouteDay[]>;
  abstract listRouteDayStoresByRoute(id_route_day: string): Promise<RouteDayStore[]>;
  abstract listDays(): Promise<Day[]>;
}