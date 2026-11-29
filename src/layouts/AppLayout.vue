<script setup lang="ts">
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth.store";
import { logout } from "../services/auth.service";
import {
  House,
  Users,
  UserRound,
  CalendarDays,
  LogOut,
  User,
} from "lucide-vue-next";

const router = useRouter();
const authStore = useAuthStore();

async function handleLogout() {
  try {
    await logout();
  } finally {
    authStore.clearUser();
    await router.push("/login");
  }
}
</script>

<template>
  <div class="layout">
    <header class="layout-header">
      <div class="brand">
        <strong>IATRYON</strong>
      </div>

      <div class="header-user">
        <span>Hola, {{ authStore.user?.userName }}</span>
        <button class="logout-button" @click="handleLogout">
          <LogOut :size="15" />
          <span> Cerrar sesión</span>
        </button>
      </div>
    </header>

    <aside class="layout-sidebar">
      <nav>
        <RouterLink to="/">
          <House :size="20" />
          Inicio
        </RouterLink>

        <RouterLink v-if="authStore.user?.role === 'ADMIN'" to="/users">
          <Users :size="20" />
          Usuarios
        </RouterLink>

        <RouterLink to="/patients">
          <UserRound :size="20" />
          Pacientes
        </RouterLink>

        <RouterLink to="/appointments">
          <CalendarDays :size="20" />
          Citas Médicas
        </RouterLink>
      </nav>
    </aside>

    <main class="layout-main">
      <RouterView />
    </main>
  </div>
</template>
