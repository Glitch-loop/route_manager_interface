import type { LocationDTO } from "@/shared/dtos/LocationDTO";
import type { ProductDTO } from "@/shared/dtos/ProductDTO";
import type { RouteTransactionDescriptionDTO } from "@/shared/dtos/RouteTransactionDescriptionDTO";
import type { RouteTransactionDTO } from "@/shared/dtos/RouteTransactionDTO";

export type RouteTransactionFormatProps = {
  routeTransaction: RouteTransactionDTO;
  productsInventory: Map<string, ProductDTO>;
};

export type SummarizeRouteTransacionsOfTheDayProp = {
  products: Map<string, ProductDTO>;
  locations: Map<string, LocationDTO>;
  routeTransactions: RouteTransactionDTO[];
};

export type ProductTableRouteTransactionProps = {
  arrayProducts: RouteTransactionDescriptionDTO[];
  productsInventory: Map<string, ProductDTO>;
  totalSectionCaptionMessage?: string;
  emptyMovementCaption?: string;
};

export type SectionTitleProps = {
  title: string;
  caption: string | undefined;
  titlePositionStyle: string;
};

export type SubtotalLineProps = {
  description: string;
  total: string;
  fontclassName: string;
};

export type TotalsSummarizeProps = {
  routeTransaction: RouteTransactionDTO;
};
