import { UserDTO } from "@/shared/dtos/UserDTO";

export function getUserInformation(idUser: string, attribute: "name"|"cellphone", usersMap: Map<string, UserDTO>):string {
  const user: UserDTO|undefined = usersMap.get(idUser);
  console.log(user)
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
