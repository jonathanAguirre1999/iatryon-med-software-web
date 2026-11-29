import { createRouter, createWebHistory } from "vue-router";
import { useAuthStore } from "../stores/auth.store";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/login",
      name: "login",
      component: () => import("../views/LoginView.vue"),
      meta: {
        guestOnly: true,
      },
    },
    {
      path: "/",
      component: () => import("../layouts/AppLayout.vue"),
      meta: {
        requiresAuth: true,
      },
      children: [
        {
          path: "",
          name: "home",
          component: () => import("../views/HomeView.vue"),
          meta: {
            roles: ["ADMIN", "RECEPTIONIST", "DOCTOR"],
          },
        },
        {
          path: "users",
          name: "users",
          component: () => import("../views/UsersView.vue"),
          meta: {
            roles: ["ADMIN"],
          },
        },
        {
          path: "patients",
          name: "patients",
          component: () => import("../views/PatientsView.vue"),
          meta: {
            roles: ["ADMIN", "RECEPTIONIST", "DOCTOR"],
          },
        },
        {
          path: "appointments",
          name: "appointments",
          component: () => import("../views/AppointmentsView.vue"),
          meta: {
            roles: ["ADMIN", "RECEPTIONIST", "DOCTOR"],
          },
        },
      ],
    },
  ],
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();

  if (!authStore.initialized) {
    await authStore.restoreSession();
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return "/login";
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return "/";
  }

  const allowedRoles = to.meta.roles as string[] | undefined;

  if (
    allowedRoles &&
    authStore.user &&
    !allowedRoles.includes(authStore.user.role)
  ) {
    return "/";
  }
});

export default router;
