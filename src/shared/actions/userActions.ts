'use server'

// Infrastructure
import { apiClient } from '@/infrastructure/datasources/BackendDatasource';
import { UserDTO } from '@/shared/dtos/UserDTO';

interface LoginRequestInterface {
	cellphone: string;
	password: string;
}

export async function login(cellphone: string, password: string): Promise<string|null> {
  const body: LoginRequestInterface = {
    cellphone: cellphone,
    password: password
  }

  try {
    const access_token = await apiClient.post<unknown>(
      '/security/login',
      body
    );

    if (typeof access_token !== "string" || !access_token) return null;

    await apiClient.setAuthTokenCookie(access_token);
    return access_token;
  } catch {
    return null;
  }
}


export async function getAllUsers():Promise<UserDTO[]>  {
  try {
    const users = await apiClient.get<UserDTO[]>('/users');
    return users.data;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to retrieve users: ${message}`);
  }
}