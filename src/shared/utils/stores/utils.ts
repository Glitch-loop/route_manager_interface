import { LocationDTO } from "@/shared/dtos/LocationDTO";

/**
 * Formats a location's street, exterior number, colony, and postal code.
 *
 * @returns An address in the form `"<street> #<number>, <colony>. C.P: <postal code>"`.
 */
export function getAddressOfStore(store: LocationDTO): string {
  const { street, ext_number, colony, postal_code } = store;
  return `${street} #${ext_number}, ${colony}. C.P: ${postal_code}`;
}
