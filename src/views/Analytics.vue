<script setup>
import { ref, onMounted } from "vue";
import api from "@/api/axios";

const loading = ref(true);
const stats = ref({
  baik: 0,
  rusak: 0,
  dilelang: 0,
  tidak_dipakai: 0,
});

const fetchAnalytics = async () => {
  try {
    const res = await api.get("/analytics");
    stats.value = res.data.data;
  } catch (err) {
    console.error("Gagal load analytics", err);
  } finally {
    loading.value = false;
  }
};

onMounted(fetchAnalytics);
</script>


<template>
  <div class="page-container">
    <h1 class="page-title mb-8 text-lg font-semibold text-slate-800 dark:text-slate-100">
      Analytics
    </h1>

    <div v-if="loading" class="text-slate-500">
      Memuat data analytics...
    </div>

    <template v-else>
      <div class="grid grid-cols-4 gap-6 mb-10">
        <div class="stat-card">
          <div class="stat-icon bg-cyan-100 text-cyan-600 dark:bg-cyan-900/40 dark:text-cyan-300">
            ✔
          </div>
          <span class="text-slate-500 dark:text-slate-400">Barang Baik</span>
          <p class="stat-value">{{ stats.baik }}</p>
        </div>

        <div class="stat-card">
          <div class="stat-icon bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300">
            !
          </div>
          <span class="text-slate-500 dark:text-slate-400">Barang Rusak</span>
          <p class="stat-value">{{ stats.rusak }}</p>
        </div>

        <div class="stat-card">
          <div class="stat-icon bg-yellow-100 text-yellow-600 dark:bg-yellow-900/40 dark:text-yellow-300">
            🏷
          </div>
          <span class="text-slate-500 dark:text-slate-400">Dilelang</span>
          <p class="stat-value">{{ stats.dilelang }}</p>
        </div>

        <div class="stat-card">
          <div class="stat-icon bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
            ✕
          </div>
          <span class="text-slate-500 dark:text-slate-400">Tidak Dipakai</span>
          <p class="stat-value">{{ stats.tidak_dipakai }}</p>
        </div>
      </div>

      <div class="card p-8">
        <div class="chart">
          <div class="chart-bar" :style="{ height: stats.baik + '%' }">
            <span>Baik</span>
          </div>

          <div class="chart-bar" :style="{ height: stats.rusak + '%' }">
            <span>Rusak</span>
          </div>

          <div class="chart-bar" :style="{ height: stats.dilelang + '%' }">
            <span>Dilelang</span>
          </div>

          <div class="chart-bar" :style="{ height: stats.tidak_dipakai + '%' }">
            <span>Tidak Dipakai</span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>