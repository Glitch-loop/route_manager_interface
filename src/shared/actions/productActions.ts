'use server'

// DTOs
import { ProductDTO } from '@/shared/dtos/ProductDTO';

// Raw API Responses
import { RawProductApiResponse } from '@/shared/raw-api-responses/rawProductApiResponse';

// Mapper
import { rawApiResponseToDTOMapper } from '@/shared/mappers/rawApiResponseToDTOMapper';

// DataSources
import { apiClient } from '@/infrastructure/datasources/BackendDatasource';

interface PaginatedProductsResponseInterface {
  items?: RawProductApiResponse[];
  data?: RawProductApiResponse[];
  collection?: RawProductApiResponse[];
  products?: RawProductApiResponse[];
}

interface CreateProductRequestInterface {
  product_name: string;
  cost: number;
  quantity_presentation: number;
  order_to_show: number;
  id_measurement_unit: string;
  base_price: number;
  barcode?: string;
}

interface UpdateProductRequestInterface {
  product_name?: string;
  cost?: number;
  quantity_presentation?: number;
  order_to_show?: number;
  id_measurement_unit?: string;
  barcode?: string;
}

interface CreateProductPriceRequestInterface {
  price: number;
  id_client?: string;
  id_location?: string;
  id_route_day?: string;
}

export async function insertProduct(product: CreateProductRequestInterface): Promise<void> {
  try {
    const body: CreateProductRequestInterface = {
      product_name: product.product_name,
      cost: product.cost,
      quantity_presentation: product.quantity_presentation,
      order_to_show: product.order_to_show,
      id_measurement_unit: product.id_measurement_unit,
      base_price: product.base_price,
      barcode: product.barcode,
    };

    await apiClient.post<void, CreateProductRequestInterface>('/products', body);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to insert product: ${message}`);
  }
}

export async function updateProduct(product: ProductDTO): Promise<void> {
  try {
    const body: UpdateProductRequestInterface = {
      product_name: product.product_name,
      cost: product.cost,
      quantity_presentation: product.quantity_presentation,
      order_to_show: product.order_to_show,
      id_measurement_unit: product.id_measurement_unit,
      barcode: product.barcode,
    };

    await apiClient.patch<void, UpdateProductRequestInterface>(`/products/${encodeURIComponent(product.id_product)}`, body);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to update product: ${message}`);
  }
}

export async function deactivateProduct(id_product: string): Promise<void> {
  try {
    await apiClient.patch<void>(`/products/${encodeURIComponent(id_product)}/deactivate`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to deactivate product: ${message}`);
  }
}

export async function reactivateProduct(id_product: string): Promise<void> {
  try {
    await apiClient.patch<void>(`/products/${encodeURIComponent(id_product)}/reactivate`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to reactivate product: ${message}`);
  }
}

export async function insertProductPrice(id_product: string, price: CreateProductPriceRequestInterface): Promise<void> {
  try {
    const body: CreateProductPriceRequestInterface = {
      price: price.price,
      id_client: price.id_client,
      id_location: price.id_location,
      id_route_day: price.id_route_day,
    };

    await apiClient.post<void, CreateProductPriceRequestInterface>(`/products/${encodeURIComponent(id_product)}/prices`, body);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to insert product price: ${message}`);
  }
}

export async function deleteProductPrice(id_product: string, id_product_price: string): Promise<void> {
  try {
    await apiClient.delete<void>(`/products/${encodeURIComponent(id_product)}/prices/${encodeURIComponent(id_product_price)}`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to delete product price: ${message}`);
  }
}

export async function retrieveAllProducts(status_product = true): Promise<ProductDTO[]> {
  try {
    const allProducts: RawProductApiResponse[] = await recursiveListProducts(undefined);
    /*
      Note (06-25-26):

      Backend doesn't provide a param to list only active ones, so this repo will filter 
      the products to let only active or inactive ones.

      Active product: product_status = 1
    */
    
    const products: ProductDTO[] = allProducts
      .filter((product) => (status_product ? product.product_status === 1 : product.product_status === 0));

    return products.map((product) => rawApiResponseToDTOMapper.toDTO(product));
  } catch (error) {
    throw new Error('Error fetching products: ' + error);
  }
}

export async function deleteProduct(): Promise<void> {
  // Note (06-18-26): Vendor's app must not perform this operation.
  return;
}

export async function recursiveListProducts(next_item: string | undefined): Promise<RawProductApiResponse[]> {
  const allProducts: RawProductApiResponse[] = [];
  let nextItem: string | undefined = next_item;

  try {
    do {
      const urlToRequest = nextItem 
        ? `/products?limit=100&next_item=${nextItem}`
        : `/products?limit=100`;

      const response = await apiClient.get<RawProductApiResponse[]>(urlToRequest);

      // Accumulate items from the current page
      if (response.data && response.data.length > 0) {
        allProducts.push(...response.data);
      }

      // Check if another page exists
      if (!response.meta || !response.meta.has_next_page) {
        break;
      }

      nextItem = response.meta.next_item;

    } while (nextItem);

    return allProducts;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to list products: ${message}`);
  }
}
