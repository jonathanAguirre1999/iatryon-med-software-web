import { UserRole } from "../types/auth";

const API_URL = import.meta.env.VITE_API_URL;
export type IdType = "CEDULA" | "PASAPORTE" | "LICENCIA" | "OTRO";

export interface Doctor {
  id: string;
  fullName: string;
  userName: string;
}

export interface User {
  id: string;
  userName: string;
  fullName: string;
  role: UserRole;
  email: string;
  idType: IdType;
  idNumber: string;
  isActive: boolean;
  isAccountBlocked: boolean;
}

export interface CreateUserRequest {
  fullName: string;
  userName: string;
  password: string;
  email: string;
  idType: IdType;
  idNumber: string;
  role: UserRole;
}

export interface UpdateUserRequest {
  fullName?: string;
  userName?: string;
  role?: UserRole;
  email?: string;
  idType?: IdType;
  idNumber?: string;
}

export async function getDoctors(): Promise<Doctor[]> {
  const response = await fetch(`${API_URL}/api/users/doctors`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    let message = "Error al obtener el listado de doctores";

    try {
      const error = await response.json();
      message = error.message ?? message;
    } catch {}

    throw new Error(message);
  }

  return response.json();
}

export async function getUsers(): Promise<User[]> {
  const response = await fetch(`${API_URL}/api/users`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al obtener el listado de usuarios");
  }

  return response.json();
}

export async function createUser(data: CreateUserRequest): Promise<User> {
  const response = await fetch(`${API_URL}/api/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al crear el usuario");
  }

  return response.json();
}

export async function updateUser(
  id: string,
  data: UpdateUserRequest,
): Promise<User> {
  const response = await fetch(`${API_URL}/api/users/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al actualizar el usuario");
  }

  return response.json();
}

export async function changeUserActiveStatus(
  id: string,
  isActive: boolean,
): Promise<User> {
  const response = await fetch(`${API_URL}/api/users/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ isActive }),
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al cambiar el estado del usuario");
  }

  return response.json();
}

export async function changeUserBlockStatus(
  id: string,
  isAccountBlocked: boolean,
): Promise<User> {
  const response = await fetch(`${API_URL}/api/users/${id}/block`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ isAccountBlocked }),
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(
      error.message ?? "Error al modificar el bloqueo de la cuenta",
    );
  }

  return response.json();
}

export async function getInactiveUsers(): Promise<User[]> {
  const response = await fetch(`${API_URL}/api/users/inactive`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al obtener usuarios inactivos");
  }

  return response.json();
}
