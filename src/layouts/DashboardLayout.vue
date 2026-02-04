<script setup>
import Sidebar from "@/components/Sidebar.vue";
</script>

<template>
  <div class="flex h-screen bg-slate-50 dark:bg-slate-900">
    <Sidebar />
    <main class="flex-1 overflow-y-auto">
      <router-view />
    </main>
  </div>
</template>
