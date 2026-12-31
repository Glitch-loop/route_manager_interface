"use client";

import { useState } from "react";
import {
  Alert, Button, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField,
} from "@mui/material";

import { UserDTO } from "@/shared/dtos/UserDTO";
import { useUsers } from "@/shared/hooks/users/useUsers";

export default function UserPage() {
  const { users, isLoading, error, fetchUsers } = useUsers();
  const [selectedUser, setSelectedUser] = useState<UserDTO | null>(null);

  return (
    <div className="flex w-full h-full flex-col gap-3 p-4 overflow-auto">
      <Alert severity="info">
        La creación, edición y eliminación de usuarios aún no están disponibles.
      </Alert>
      {error && <Alert severity="error">No se pudieron cargar los usuarios. Intente actualizar la lista.</Alert>}
      <div>
        <Button onClick={() => { setSelectedUser(null); void fetchUsers(); }} disabled={isLoading}>Actualizar lista</Button>
        {isLoading && <span>Cargando usuarios...</span>}
      </div>
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 basis-1/3">
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Teléfono</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!error && users.map((user) => (
                  <TableRow key={user.id_user} hover selected={selectedUser?.id_user === user.id_user} tabIndex={0}
                    onClick={() => { if (!isLoading) setSelectedUser(user); }}
                    onKeyDown={(event) => {
                      if (!isLoading && (event.key === "Enter" || event.key === " ")) {
                        event.preventDefault();
                        setSelectedUser(user);
                      }
                    }} className="cursor-pointer">
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.cellphone ?? "No disponible"}</TableCell>
                  </TableRow>
                ))}
                {!isLoading && !error && users.length === 0 && (
                  <TableRow><TableCell colSpan={2}>No hay usuarios.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </div>
        <div className="flex-1 basis-2/3 flex flex-col gap-4">
          <TextField label="Nombre" value={selectedUser?.name ?? ""} disabled fullWidth />
          <TextField label="Teléfono" value={selectedUser?.cellphone ?? ""} disabled fullWidth />
          <div className="flex flex-wrap gap-4">
            <Button variant="contained" color="warning" onClick={() => setSelectedUser(null)} disabled={!selectedUser}>Cancelar</Button>
            <Button variant="contained" color="primary" disabled>Insertar</Button>
            <Button variant="contained" color="secondary" disabled>Actualizar</Button>
            <Button variant="contained" color="error" disabled>Eliminar</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
