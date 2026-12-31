import type { ProductPriceDTO } from '@/shared/dtos/ProductPriceDTO';

export function getLatestBasePrice(prices: ProductPriceDTO[]): ProductPriceDTO | undefined {
  let latestPrice: ProductPriceDTO | undefined;
  let latestTime = -Infinity;

  for (const price of prices) {
    if (price.id_client !== undefined || price.id_location !== undefined || price.id_route_day !== undefined) {
      continue;
    }

    const time = new Date(price.created_at).getTime();
    if (Number.isNaN(time)) {
      throw new Error('El precio base tiene una fecha inválida.');
    }
    if (time > latestTime) {
      latestPrice = price;
      latestTime = time;
    }
  }

  return latestPrice;
}
