import { UserDTO } from "@/shared/dtos/UserDTO";

/**
 * Looks up a user's name or cellphone by ID.
 *
 * @param idUser - Key in the users map.
 * @param attribute - User attribute to return.
 * @param usersMap - Users indexed by ID.
 * @returns The requested value, `"Usuario no encontrado"` for a missing user,
 * or `"Teléfono no disponible"` for a `null` cellphone.
 */
export function getUserInformation(idUser: string, attribute: "name"|"cellphone", usersMap: Map<string, UserDTO>):string {
  const user: UserDTO|undefined = usersMap.get(idUser);
  let userInformation: string = "";
  if(user === undefined) userInformation = "Usuario no encontrado";
  else {
    const { name, cellphone } = user;
    if (attribute === "name") userInformation = name;
    else {
      if (cellphone === null) userInformation = "Teléfono no disponible";
      else userInformation = cellphone;
    }
  }
  return userInformation;
}
