<script setup lang="ts">
import { onMounted, ref } from "vue";
import {
  getUsers,
  createUser,
  updateUser,
  User,
  CreateUserRequest,
  UpdateUserRequest,
  changeUserActiveStatus,
  changeUserBlockStatus,
  getInactiveUsers,
} from "../services/users.service";
import UserForm from "../components/UserForm.vue";
import DoctorScheduleEditorForm from "../components/DoctorScheduleEditorForm.vue";

const users = ref<User[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);
const selectedUser = ref<User | null>(null);
const mode = ref<"create" | "edit" | null>(null);
const inactiveUsers = ref<User[]>([]);
const showInactiveUsers = ref(false);
const loadingInactiveUsers = ref(false);

async function loadUsers() {
  loading.value = true;
  error.value = null;

  try {
    users.value = await getUsers();
  } catch (err) {
    if (err instanceof Error) {
      error.value = err.message;
    } else {
      error.value = "Error desconocido al cargar usuarios";
    }
  } finally {
    loading.value = false;
  }
}

async function loadInactiveUsers() {
  loadingInactiveUsers.value = true;
  error.value = null;

  try {
    inactiveUsers.value = await getInactiveUsers();
    showInactiveUsers.value = true;
  } catch (err) {
    error.value =
      err instanceof Error
        ? err.message
        : "Error desconocido al cargar usuarios inactivos";
  } finally {
    loadingInactiveUsers.value = false;
  }
}

function selectUser(user: User) {
  selectedUser.value = user;
  mode.value = "edit";
}

function startCreate() {
  selectedUser.value = null;
  mode.value = "create";
}

async function deactivateUser(user: User) {
  error.value = null;

  try {
    const deactivatedUser = await changeUserActiveStatus(user.id, false);

    users.value = users.value.filter(
      (activeUser) => activeUser.id !== deactivatedUser.id,
    );

    selectedUser.value = null;

    if (showInactiveUsers.value) {
      inactiveUsers.value.push(deactivatedUser);
    }
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : "Error al desactivar el usuario";
  }
}

async function reactivateUser(user: User) {
  error.value = null;

  try {
    const reactivatedUser = await changeUserActiveStatus(user.id, true);

    inactiveUsers.value = inactiveUsers.value.filter(
      (inactiveUser) => inactiveUser.id !== reactivatedUser.id,
    );

    users.value.push(reactivatedUser);
  } catch (err) {
    error.value =
      err instanceof Error ? err.message : "Error al reactivar el usuario";
  }
}

async function handleUserSubmit(data: CreateUserRequest | UpdateUserRequest) {
  error.value = null;

  try {
    if (mode.value === "create") {
      const createdUser = await createUser(data as CreateUserRequest);

      users.value.push(createdUser);
    }

    if (mode.value === "edit" && selectedUser.value) {
      const updatedUser = await updateUser(
        selectedUser.value.id,
        data as UpdateUserRequest,
      );

      const index = users.value.findIndex((user) => user.id === updatedUser.id);

      if (index !== -1) {
        users.value[index] = updatedUser;
      }

      selectedUser.value = updatedUser;
    }

    mode.value = null;
  } catch (err) {
    if (err instanceof Error) {
      error.value = err.message;
    } else {
      error.value = "Error desconocido al guardar";
    }
  }
}

function cancelForm() {
  mode.value = null;
  selectedUser.value = null;
}

async function handleActiveStatus() {
  if (!selectedUser.value) {
    return;
  }

  error.value = null;

  try {
    const updatedUser = await changeUserActiveStatus(
      selectedUser.value.id,
      !selectedUser.value.isActive,
    );

    users.value = users.value.filter((user) => user.id !== updatedUser.id);

    selectedUser.value = null;
    mode.value = null;
  } catch (err) {
    error.value =
      err instanceof Error
        ? err.message
        : "Error al cambiar el estado del usuario";
  }
}

async function handleBlockStatus() {
  if (!selectedUser.value) {
    return;
  }

  error.value = null;

  try {
    const updatedUser = await changeUserBlockStatus(
      selectedUser.value.id,
      !selectedUser.value.isAccountBlocked,
    );

    updateUserInList(updatedUser);
  } catch (err) {
    error.value =
      err instanceof Error
        ? err.message
        : "Error al cambiar el estado de la cuenta";
  }
}

function updateUserInList(updatedUser: User) {
  const index = users.value.findIndex((user) => user.id === updatedUser.id);

  if (index !== -1) {
    users.value[index] = updatedUser;
  }

  selectedUser.value = updatedUser;
}

onMounted(loadUsers);
</script>

<template>
  <section>
    <h1 class="section-title">Usuarios</h1>

    <div class="actions">
      <button class="btn-success" @click="startCreate">Nuevo usuario</button>
      <button class="btn-secondary" @click="loadInactiveUsers">
        Ver inactivos
      </button>
    </div>

    <section v-if="showInactiveUsers">
      <h2>Usuarios inactivos</h2>

      <p v-if="loadingInactiveUsers">Cargando usuarios inactivos</p>

      <p v-else-if="inactiveUsers.length === 0">
        No existen usuarios inactivos.
      </p>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="user in inactiveUsers" :key="user.id">
              <td>{{ user.fullName }}</td>
              <td>{{ user.userName }}</td>
              <td>{{ user.role }}</td>
              <td>{{ user.isActive ? "ACTIVO" : "INACTIVO" }}</td>
              <td>
                <button @click="reactivateUser(user)">Reactivar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="actions">
        <button class="btn-secondary" @click="showInactiveUsers = false">
          Cerrar
        </button>
      </div>
    </section>

    <p v-if="loading">Cargando usuarios</p>

    <p v-else-if="error">{{ error }}</p>

    <p v-else-if="users.length === 0">No existen usuarios registrados.</p>

    <div v-else class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Usuario</th>
            <th>Rol</th>
            <th>Estado</th>
            <th>Cuenta</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="user in users"
            :key="user.id"
            :class="{ selected: selectedUser?.id === user.id }"
            @click="selectUser(user)"
          >
            <td>{{ user.fullName }}</td>
            <td>{{ user.userName }}</td>
            <td>{{ user.role }}</td>
            <td>
              {{ user.isActive ? "ACTIVO" : "INACTIVO" }}
            </td>
            <td>
              {{ user.isAccountBlocked ? "BLOQUEADA" : "HABILITADA" }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="selectedUser" class="card">
      <p>
        <strong>Usuario: </strong>
        {{ selectedUser.fullName }}
      </p>
      <p>
        <strong>Rol: </strong>
        {{ selectedUser.role }}
      </p>

      <div class="actions">
        <button class="btn-danger" @click="handleActiveStatus">
          {{ selectedUser.isActive ? "Desactivar" : "Activar" }}
        </button>

        <button class="btn-secondary" @click="handleBlockStatus">
          {{ selectedUser.isAccountBlocked ? "Desbloquear" : "Bloquear" }}
        </button>
      </div>

      <DoctorScheduleEditorForm
        v-if="selectedUser?.role === 'DOCTOR'"
        :doctor-id="selectedUser.id"
      />
    </div>

    <UserForm
      v-if="mode"
      :user="mode === 'edit' ? selectedUser : null"
      @submit="handleUserSubmit"
      @cancel="cancelForm"
    />
  </section>
</template>
