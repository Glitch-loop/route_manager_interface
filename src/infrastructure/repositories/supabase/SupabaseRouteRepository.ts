// Libraries
import { injectable, inject } from 'tsyringe';

// Object values
import { Day } from '@/shared/value_objects/Day';
import { RouteDay } from '@/shared/value_objects/RouteDay';
import { RouteDayStore } from '@/shared/value_objects/RouteDayStore';

// Entities
import { Route } from '@/shared/entities/Route';

// Interfaces
import { RouteRepository } from '@/shared/interfaces/RouteRepository';

// Infrastructure
import { SupabaseDataSource } from '@/infrastructure/datasources/SupabaseDataSource'; 

// Utils
import { TOKENS } from '@/infrastructure/di/tokens';
import { SERVER_DATABASE_ENUM } from '@/infrastructure/persistence/enums/serverTablesEnum';

import RouteDayStoreDTO from '@/application/dto/RouteDayStoreDTO';

@injectable()
export class SupabaseRouteRepository implements RouteRepository {
  constructor(@inject(TOKENS.SupabaseDataSource) private readonly dataSource: SupabaseDataSource) {}

  private get supabase() {
    return this.dataSource.getClient();
  }

  async insertRouteDays(idRoute: string, idDay: string): Promise<void> {
    try {
      const { error } = await this.supabase.from(SERVER_DATABASE_ENUM.ROUTE_DAY)
      .insert({ id_route: idRoute, id_day: idDay });
      
      if (error) throw new Error('Error inserting route day: ' + error.message);

    } catch(error) {
      if (error) throw new Error('Error inserting route day: ' + error);
    }    
  }

  async insertRouteDayStores(routeDayStores:RouteDayStore[]):Promise<void> {
    try {
      const routeDayStoresToInsert = routeDayStores.map((routeDayStore:RouteDayStoreDTO) => {
        const { id_store, position_in_route, id_route_day } = routeDayStore;
        return {
          id_route_day: id_route_day,
          position_in_route: position_in_route,
          id_store: id_store
        }
      });

      const { error } = await this.supabase.from(SERVER_DATABASE_ENUM.ROUTE_DAY_STORES)
      .insert(routeDayStoresToInsert);
      
      if (error) throw new Error('Error inserting route day stores: ' + error.message);

    } catch(error) {
      if (error) throw new Error('Error inserting route day stores: ' + error);
    }
  }

  async deleteRouteDayStores(idRouteDay: string): Promise<void> {
    try {
      const { error } = await this.supabase.from(SERVER_DATABASE_ENUM.ROUTE_DAY_STORES)
      .delete()
      .eq('id_route_day', idRouteDay)
      
      if (error) throw new Error('Error deleting route day stores: ' + error.message);
    } catch (error) {
      if (error) throw new Error('Error deleting route day stores: ' + error);
    }
  }

  async listRoutes(): Promise<Route[]> {
    try {

      const routes:Route[] = [];

      const { data, error } = await this.supabase.from(SERVER_DATABASE_ENUM.ROUTES).select('*');
      if (error) throw new Error('Error fetching routes: ' + error.message);

      for (const route of data) {
        const { id_route, route_name, description, route_status, id_vendor } = route;
        routes.push(new Route(
          id_route,
          route_name,
          description,
          route_status,
          id_vendor,
          []
        ))
      }

      return routes;
    } catch (error) {
      throw new Error('Error fetching routes: ' + error);
    }
  }

  async listRoutesByUser(user: string): Promise<Route[]> {
    try {
      const { data, error } = await this.supabase
        .from(SERVER_DATABASE_ENUM.ROUTES)
        .select('*')
        .eq('id_vendor', user);

      if (error) throw new Error('Error fetching routes: ' + error.message);

      const routes: Route[] = data.map(route => {
        const { id_route, route_name, description, route_status, id_vendor } = route;
        return new Route(id_route, route_name, description, route_status, id_vendor, []);
      });

      return routes;
        
    } catch (error) {
      throw new Error('Error fetching routes: ' + error);
    }
  }

  async retrieveRouteByIds(routeIds: string[]): Promise<Route[]> {
    if (!routeIds.length) return [];

    try {
      const { data, error } = await this.supabase
        .from(SERVER_DATABASE_ENUM.ROUTES)
        .select('*')
        .in('id_route', routeIds);

      if (error) throw new Error('Error fetching routes by ids: ' + error.message);

      const routes: Route[] = data.map(route => {
        const { id_route, route_name, description, route_status, id_vendor } = route;
        return new Route(id_route, route_name, description, route_status, id_vendor, []);
      });

      return routes;
    } catch (error) {
      throw new Error('Error fetching routes by ids: ' + error);
    }
  }

  async listDays(): Promise<Day[]> {
    try {
      const { data, error } = await this.supabase.from(SERVER_DATABASE_ENUM.DAYS).select();
      if (error) throw new Error('Error fetching days: ' + error.message);
      return data;
    } catch (error) {
      throw new Error('Error fetching days: ' + error);
    }
  }

  async listRouteDaysByRoute(id_route: string): Promise<RouteDay[]> {
    try {
      const { data, error } = await this.supabase
        .from(SERVER_DATABASE_ENUM.ROUTE_DAY)
        .select('*')
        .eq('id_route', id_route);
      if (error) throw new Error('Error fetching route days by route: ' + error.message);
      return data;
    } catch (error) {
      throw new Error('Error fetching route days by route: ' + error);
    }
  }

  async listRouteDayStoresByRoute(id_route_day: string): Promise<RouteDayStore[]> {
    try {
      const { data, error } = await this.supabase
        .from(SERVER_DATABASE_ENUM.ROUTE_DAY_STORES)
        .select('*')
        .eq('id_route_day', id_route_day);
      if (error) throw new Error('Error fetching route day stores by route day: ' + error.message);
      return data;
    } catch (error) {
      throw new Error('Error fetching route day stores by route day: ' + error);
    }
  }
  
}