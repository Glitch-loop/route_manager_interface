import RouteTransactionServerModel from '@/shared/models/server-models/RouteTransactionServerModel';

import { isRouteTransactionDescriptionServerModel } from '@/shared/guards/server-models/isRouteTransactionDescriptionServerModel';

export function isRouteTransactionServerModel(model: unknown): model is RouteTransactionServerModel {
  return (
    typeof model === 'object' &&
    model !== null &&
    'id_transaction' in model && typeof model.id_transaction === 'string' &&
    'received_amount' in model && typeof model.received_amount === 'number' &&
    'created_at' in model && typeof model.created_at === 'string' &&
    'state' in model && typeof model.state === 'string' &&
    'latitude' in model && typeof model.latitude === 'string' &&
    'longitude' in model && typeof model.longitude === 'string' &&
    'id_location' in model && typeof model.id_location === 'string' &&
    'created_by' in model && typeof model.created_by === 'string' &&
    'id_work_day' in model && typeof model.id_work_day === 'string' &&
    'id_payment_method' in model && typeof model.id_payment_method === 'string' &&
    'id_payment_schema' in model && typeof model.id_payment_schema === 'string' &&
    'transaction_descriptions' in model && Array.isArray(model.transaction_descriptions) && model.transaction_descriptions.every(isRouteTransactionDescriptionServerModel)
  );
}
