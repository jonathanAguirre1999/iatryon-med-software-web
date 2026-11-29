<script setup lang="ts">
import { ref, onMounted, onUpdated } from "vue";
import { useAuthStore } from "../stores/auth.store";
import {
  Appointment,
  CreateAppointmentRequest,
  UpdateAppointmentRequest,
  getAppointmentById,
  getAppointments,
  createAppointment,
  updateAppointment,
  updateAppointmentStatus,
  type AppointmentStatus,
} from "../services/appointment.service";
import AppointmentForm from "../components/AppointmentForm.vue";
import { getPatients, type Patient } from "../services/patient.service";
import { getDoctors, type Doctor } from "../services/users.service";

const authStore = useAuthStore();
const appointments = ref<Appointment[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const selectedAppointment = ref<Appointment | null>(null);
const doctors = ref<Doctor[]>([]);
const patients = ref<Patient[]>([]);

onMounted(async () => {
  loading.value = true;
  error.value = null;
  try {
    await Promise.all([loadAppointments(), loadDoctors(), loadPatients()]);
  } finally {
    loading.value = false;
  }
});

async function loadAppointments() {
  try {
    appointments.value = await getAppointments();
  } catch (err) {
    if (err instanceof Error) {
      error.value = err.message;
    } else {
      error.value = "Error desconocido";
    }
  }
}

async function loadPatients() {
  try {
    patients.value = await getPatients();
  } catch (err) {
    if (err instanceof Error) {
      error.value = err.message;
    } else {
      error.value = "Error desconocido";
    }
  }
}

async function loadDoctors() {
  try {
    doctors.value = await getDoctors();
  } catch (err) {
    if (err instanceof Error) {
      error.value = err.message;
    } else {
      error.value = "Error desconocido";
    }
  }
}

async function changeStatus(status: AppointmentStatus) {
  if (!selectedAppointment.value) return;

  const finalStatuses: AppointmentStatus[] = [
    "ASISTE",
    "NO ASISTE",
    "CANCELADA",
  ];

  if (
    finalStatuses.includes(status) &&
    !window.confirm(
      `¿Confirma cambiar la cita a ${status}? Esta acción no podrá revertirse.`,
    )
  ) {
    return;
  }

  try {
    const updatedAppointment = await updateAppointmentStatus(
      selectedAppointment.value.id,
      status,
    );

    const index = appointments.value.findIndex(
      (appointment) => appointment.id === updatedAppointment.id,
    );

    if (index !== -1) {
      appointments.value[index] = updatedAppointment;
    }

    selectedAppointment.value = updatedAppointment;
  } catch (err) {
    if (err instanceof Error) {
      error.value = err.message;
    } else {
      error.value = "Error desconocido";
    }
  }
}

function formatDate(date: string) {
  return new Date(date).toLocaleString("es-EC", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function selectAppointment(appointment: Appointment) {
  selectedAppointment.value = appointment;
}

async function handleCreateAppointment(data: CreateAppointmentRequest) {
  error.value = null;

  try {
    const createdAppointment = await createAppointment(data);
    appointments.value.push(createdAppointment);
  } catch (err) {
    if (err instanceof Error) {
      error.value = err.message;
    } else {
      error.value = "Error desconocido";
    }
  }
}
</script>

<template>
  <section class="card">
    <h1 class="section-title">Citas Médicas</h1>

    <AppointmentForm
      :patients="patients"
      :doctors="doctors"
      @submit="handleCreateAppointment"
    />
  </section>

  <section class="card">
    <p v-if="loading">Cargando citas...</p>

    <p v-else-if="error">{{ error }}</p>

    <p v-else-if="appointments.length === 0">No existen citas en el registro</p>

    <div v-else class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Paciente</th>
            <th>Doctor</th>
            <th>Tipo</th>
            <th>Fecha</th>
            <th>Duración</th>
            <th>Estado</th>
            <th>Creada por</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="appointment in appointments"
            :key="appointment.id"
            @click="selectAppointment(appointment)"
            :class="{ selected: selectedAppointment?.id === appointment.id }"
          >
            <td>{{ appointment.patient.name }}</td>
            <td>{{ appointment.doctor.fullName }}</td>
            <td>{{ appointment.appointmentType }}</td>
            <td>{{ formatDate(appointment.startAt) }}</td>
            <td>{{ appointment.duration }} min</td>
            <td>
              <span
                class="status-badge"
                :class="`status-${appointment.status.toLowerCase().replace(' ', '-')}`"
                >{{ appointment.status }}</span
              >
            </td>
            <td>{{ appointment.createdBy.fullName }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="selectedAppointment">
      <p>
        Cita seleccionada:
        {{ selectedAppointment.patient.name }}
        -
        {{ formatDate(selectedAppointment.startAt) }}
      </p>
      <div class="actions">
        <template v-if="selectedAppointment.status === 'RESERVADA'">
          <button class="btn-secondary" @click="changeStatus('PAGADA')">
            Marcar como pagada
          </button>
          <button class="btn-danger" @click="changeStatus('CANCELADA')">
            Cancelar
          </button>
        </template>

        <template v-else-if="selectedAppointment.status === 'PAGADA'">
          <button
            :disabled="authStore.user?.role === 'RECEPTIONIST'"
            @click="changeStatus('ASISTE')"
            class="btn-secondary"
          >
            Asistió
          </button>
          <button
            :disabled="authStore.user?.role === 'RECEPTIONIST'"
            class="btn-secondary"
            @click="changeStatus('NO ASISTE')"
          >
            No asistió
          </button>
          <button class="btn-danger" @click="changeStatus('CANCELADA')">
            Cancelar
          </button>
        </template>

        <p v-else>Esta cita se encuentra cerrada</p>
      </div>
    </div>
  </section>
</template>
