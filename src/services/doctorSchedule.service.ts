import type { AppointmentType } from "./appointment.service";

const API_URL = import.meta.env.VITE_API_URL;

export interface AvailabilitySlot {
  startAt: string;
  endAt: string;
}

export interface DoctorAvailability {
  doctorId: string;
  date: string;
  appointmentType: AppointmentType;
  duration: number;
  slots: AvailabilitySlot[];
}

export interface ScheduleBlock {
  start: string;
  end: string;
}

export interface DoctorSchedule {
  id: string;
  doctorId: string;
  dayOfWeek: number;
  blocks: ScheduleBlock[];
  isActive: boolean;
}

export async function getDoctorAvailability(
  doctorId: string,
  date: string,
  appointmentType: AppointmentType,
  signal?: AbortSignal,
): Promise<DoctorAvailability> {
  const params = new URLSearchParams({
    date,
    appointmentType,
  });

  const response = await fetch(
    `${API_URL}/api/doctors/${doctorId}/availability?${params}`,
    {
      method: "GET",
      credentials: "include",
      signal,
    },
  );

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al obtener disponibilidad");
  }

  return response.json();
}

export async function getDoctorSchedules(
  doctorId: string,
): Promise<DoctorSchedule[]> {
  const response = await fetch(`${API_URL}/api/doctors/${doctorId}/schedule`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al obtener horarios del doctor");
  }

  return response.json();
}

export async function setDoctorSchedule(
  doctorId: string,
  dayOfWeek: number,
  blocks: ScheduleBlock[],
): Promise<DoctorSchedule> {
  const response = await fetch(
    `${API_URL}/api/doctors/${doctorId}/schedule/${dayOfWeek}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ blocks }),
    },
  );

  if (!response.ok) {
    const error = await response.json();

    throw new Error(error.message ?? "Error al guardar horario");
  }

  return response.json();
}
