<script setup>
import { ref, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import api from "@/api/axios";

const router = useRouter();
const user = ref(null);

const isDark = ref(false);

onMounted(() => {
  isDark.value = localStorage.theme === "dark";
  document.documentElement.classList.toggle("dark", isDark.value);
  const storedUser = localStorage.getItem("user");
  if (storedUser) {
    user.value = JSON.parse(storedUser);
  }
});

watch(isDark, (val) => {
  document.documentElement.classList.toggle("dark", val);
  localStorage.theme = val ? "dark" : "light";
});

const logout = async () => {
  try {
    await api.post("/logout");
  } catch (e) {
    console.log("Logout error", e);
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  }
};
</script>

<template>
  <aside class="sidebar">
    <div class="mb-8">
      <p class="text-xs font-semibold text-slate-500">management</p>
      <p class="text-lg font-semibold">inventaris.</p>
    </div>

    <nav class="flex-1 space-y-2">
      <RouterLink to="/inventories" class="sidebar-link" active-class="active">
        📦 Data Inventaris
      </RouterLink>

      <RouterLink to="/members" class="sidebar-link" active-class="active">
        👤 Management Anggota
      </RouterLink>

      <RouterLink to="/analytics" class="sidebar-link" active-class="active">
        📊 Analytics
      </RouterLink>
    </nav>

    <div class="user-card">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
          👩
        </div>
        <div>
            <p class="text-sm font-medium">
            {{ user?.name ?? "Guest" }}
            </p>
            <p class="text-xs text-slate-500">
            {{ user?.email ?? "-" }}
            </p>
        </div>
      </div>

      <div class="flex items-center justify-between mt-4 text-sm">
        <span>🌙 Dark Theme</span>
        <label class="switch">
          <input type="checkbox" v-model="isDark" />
          <span class="slider"></span>
        </label>
      </div>

      <button @click="logout" class="mt-4 text-sm hover:text-red-500">
        ⎋ Logout
      </button>
    </div>
  </aside>
</template>
