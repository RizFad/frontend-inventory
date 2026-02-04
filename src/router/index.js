import { createRouter, createWebHistory } from "vue-router";

import Login from "@/views/Login.vue";
import DashboardLayout from "@/layouts/DashboardLayout.vue";
import Inventories from "@/views/Inventories.vue";
import Members from "@/views/Members.vue";
import Analytics from "@/views/Analytics.vue";

const routes = [
  {
    path: "/login",
    name: "login",
    component: Login,
    meta: { guest: true },
  },
  {
    path: "/",
    component: DashboardLayout,
    meta: { requiresAuth: true },
    children: [
      { path: "inventories", component: Inventories },
      { path: "members", component: Members },
      { path: "analytics", component: Analytics },
      { path: "", redirect: "/inventories" },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");
  
  if (to.meta.requiresAuth && !token) {
    return next("/login");
  }

  if (to.meta.guest && token) {
    return next("/");
  }

  next();
});

export default router;
