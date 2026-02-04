<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "@/api/axios";

const email = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

const router = useRouter();

const login = async () => {
  error.value = "";
  loading.value = true;

  try {
    const res = await api.post("/login", {
      email: email.value,
      password: password.value,
    });

    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));

    router.push("/");
  } catch (e) {
    error.value = "Email atau password salah";
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-100">
    <div class="w-[380px] bg-white rounded-2xl shadow-lg p-8">
      <h1 class="text-2xl font-semibold text-center mb-6">
        Inventory Login
      </h1>

      <div v-if="error" class="mb-4 text-red-500 text-sm text-center">
        {{ error }}
      </div>

      <form @submit.prevent="login" class="space-y-4">
        <input
          v-model="email"
          type="email"
          placeholder="Email"
          class="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-slate-300"
        />

        <input
          v-model="password"
          type="password"
          placeholder="Password"
          class="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-slate-300"
        />

        <button
          :disabled="loading"
          class="w-full py-3 rounded-lg bg-black text-white font-medium hover:bg-slate-800 transition"
        >
          {{ loading ? "Loading..." : "Login" }}
        </button>
      </form>
    </div>
  </div>
</template>
