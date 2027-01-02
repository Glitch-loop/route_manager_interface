"use server";

import { login } from "@/shared/actions/userActions";

export async function authenticate(cellphone: string, password: string): Promise<boolean> {
  return Boolean(await login(cellphone, password));
}
