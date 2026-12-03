import { useEffect, useState, useCallback, useMemo } from "react";

import { UserDTO } from "@/shared/dtos/UserDTO";
import { getAllUsers } from "@/shared/actions/userActions";

export function useUsers() {
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const usersMap = useMemo(() => {
    const map = new Map<string, UserDTO>();

    users.forEach((user) => {
      map.set(user.id_user, user);
    });

    return map;
  }, [users]);

  useEffect(() => {
    let isMounted = true;

    async function initUsers() {
      setIsLoading(true);
      setError(null);

      try {
        const allUsers = await getAllUsers();
        if (isMounted) {
          setUsers(allUsers);
        }
      } catch {
        if (isMounted) {
          setError("Error fetching users");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initUsers();

    return () => {
      isMounted = false;
    };
  }, []);

  const fetchUsers = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      const allUsers = await getAllUsers();
      setUsers(allUsers);
    } catch {
      setError("Error fetching users");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    users,
    usersMap,
    isLoading,
    error,
    fetchUsers,
  };
}