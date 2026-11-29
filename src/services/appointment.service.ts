const API_URL = import.meta.env.VITE_API_URL;

export type AppointmentStatus =
  | "RESERVADA"
  | "PAGADA"
  | "ASISTE"
  | "NO ASISTE"
  | "CANCELADA";

export type AppointmentType = "PRIMERA VEZ" | "SEGUIMIENTO";

export interface Appointment {
  id: string;
  patient: {
    id: string;
    name: string;
    idType: string;
    idNumber: string;
  };
  doctor: {
    id: string;
    fullName: string;
  };
  appointmentType: AppointmentType;
  startAt: string;
  endAt: string;
  duration: number;
  reason: string;
  status: AppointmentStatus;
  createdBy: {
    id: string;
    userName: string;
    fullName: string;
  };
}

export interface CreateAppointmentRequest {
  patientId: string;
  doctorId: string;
  appointmentType: AppointmentType;
  startAt: string;
  reason?: string;
}

export interface UpdateAppointmentRequest {
  appointmentType?: AppointmentType;
  startAt?: string;
  reason?: string;
  status: AppointmentStatus;
}

export async function createAppointment(
  data: CreateAppointmentRequest,
): Promise<Appointment> {
  const response = await fetch(`${API_URL}/api/appointments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (response.status !== 201) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al crear la cita");
  }
  return response.json();
}

export async function getAppointments(): Promise<Appointment[]> {
  const response = await fetch(`${API_URL}/api/appointments`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error recuperando citas");
  }

  return response.json();
}

export async function getAppointmentById(id: string): Promise<Appointment> {
  const response = await fetch(`${API_URL}/api/appointments/${id}`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al recuperar la cita");
  }

  return response.json();
}

export async function updateAppointment(
  id: string,
  data: UpdateAppointmentRequest,
): Promise<Appointment> {
  const response = await fetch(`${API_URL}/api/appointments/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al actualizar la cita");
  }

  return response.json();
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
): Promise<Appointment> {
  const response = await fetch(`${API_URL}/api/appointments/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(
      error.message ?? "Error al actualizar el estado de la cita",
    );
  }

  return response.json();
}
