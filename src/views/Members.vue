<script setup>
import { ref, onMounted, computed } from "vue";
import api from "@/api/axios";

const members = ref([]);
const loading = ref(true);
const perPage = ref(5);
const currentPage = ref(1);
const lastPage = ref(1);
const total = ref(0);
const search = ref("");
let searchTimeout = null;
const showForm = ref(false);
const isEdit = ref(false);

const form = ref({
  id: null,
  name: "",
  email: "",
  password: "",
  position: "",
  department: "",
});

const showImport = ref(false);
const importFile = ref(null);
const importing = ref(false);

const onFileChange = (e) => {
  importFile.value = e.target.files[0];
};

const importMembers = async () => {
  if (!importFile.value) {
    alert("Pilih file terlebih dahulu");
    return;
  }

  const formData = new FormData();
  formData.append("file", importFile.value);

  importing.value = true;
  try {
    await api.post("/members/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    showImport.value = false;
    importFile.value = null;
    await fetchMembers();
  } catch (err) {
    console.error(err);
    alert("Gagal import data");
  } finally {
    importing.value = false;
  }
};


const fetchMembers = async () => {
  loading.value = true;
  try {
    const res = await api.get("/members", {
      params: {
        per_page: perPage.value,
        page: currentPage.value,
        search: search.value,
      },
    });

    members.value = res.data.data;
    currentPage.value = res.data.meta.current_page;
    lastPage.value = res.data.meta.last_page;
    total.value = res.data.meta.total;
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};

const onSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
    fetchMembers();
  }, 400);
};


const changePage = (page) => {
  if (page < 1 || page > lastPage.value) return;
  currentPage.value = page;
  fetchMembers();
};

const changePerPage = () => {
  currentPage.value = 1;
  fetchMembers();
};

const pages = computed(() => {
  const range = [];
  for (let i = 1; i <= lastPage.value; i++) {
    range.push(i);
  }
  return range;
});

onMounted(fetchMembers);

const openAdd = () => {
  isEdit.value = false;
  showForm.value = true;
  form.value = {
    id: null,
    name: "",
    email: "",
    password: "",
    position: "",
    department: "",
  };
};

const openEdit = (item) => {
  isEdit.value = true;
  showForm.value = true;
  form.value = {
    id: item.id,
    name: item.name,
    email: item.email,
    password: "",
    position: item.position,
    department: item.department,
  };
};

const saveMember = async () => {
  try {
    if (isEdit.value) {
      await api.put(`/members/${form.value.id}`, form.value);
    } else {
      await api.post("/members", form.value);
    }

    showForm.value = false;
    await fetchMembers();
  } catch (err) {
    console.error(err);
  }
};

const deleteMember = async (id) => {
  if (!confirm("Yakin hapus anggota ini?")) return;

  await api.delete(`/members/${id}`);
  await fetchMembers();
};
</script>

<template>
  <div class="p-10 max-w-[1440px] mx-auto">
    <div class="flex items-center justify-between mb-8">
      <h1 class="text-lg font-semibold text-slate-800 dark:text-slate-100">
        Management Anggota
      </h1>

        <div class="flex items-center gap-3">
            <div class="relative">
                <input
                v-model="search"
                @input="onSearch"
                type="text"
                placeholder="Search"
                class="w-[260px] pl-10 pr-4 py-2 rounded-full
                        bg-slate-100 text-slate-700
                        dark:bg-slate-800 dark:text-slate-200
                        border border-transparent
                        dark:border-slate-700
                        placeholder:text-slate-400 dark:placeholder:text-slate-500
                        focus:outline-none focus:ring-2
                        focus:ring-slate-300 dark:focus:ring-slate-600"
                />
                <span class="absolute left-3 top-2.5 text-slate-400 text-sm">
                🔍
                </span>
            </div>

            <button
                @click="openAdd"
                class="flex items-center gap-2 px-5 py-2 rounded-full
                    bg-black text-white text-sm font-medium
                    hover:bg-slate-800 transition"
            >
                + Tambah Anggota
            </button>
            <button
            @click="showImport = true"
            class="flex items-center gap-2 px-5 py-2 rounded-full
                    bg-slate-200 dark:bg-slate-700
                    text-slate-700 dark:text-slate-200
                    text-sm font-medium hover:bg-slate-300 transition"
            >
            ⬆ Import
            </button>
        </div>

    </div>

    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <table class="w-full text-sm">
        <thead class="text-slate-500">
          <tr class="border-b border-slate-100 dark:border-slate-700">
            <th class="px-6 py-4 text-left">No</th>
            <th class="px-6 py-4 text-left">Nama</th>
            <th class="px-6 py-4 text-left">Jabatan</th>
            <th class="px-6 py-4 text-left">Department</th>
            <th class="px-6 py-4 text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(item, index) in members"
            :key="item.id"
            class="border-b border-slate-100 dark:border-slate-700
                   hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            <td class="px-6 py-4">
                {{ (currentPage - 1) * perPage + index + 1 }}
            </td>
            <td class="px-6 py-4 font-medium">{{ item.name }}</td>
            <td class="px-6 py-4">{{ item.position ?? "-" }}</td>
            <td class="px-6 py-4">{{ item.department ?? "-" }}</td>
            <td class="px-6 py-4 text-center space-x-2">
              <button class="btn btn-outline" @click="openEdit(item)">
                Edit
              </button>
              <button
                class="btn btn-outline text-red-500"
                @click="deleteMember(item.id)"
              >
                Hapus
              </button>
            </td>
          </tr>

          <tr v-if="!members.length && !loading">
            <td colspan="5" class="text-center py-6 text-slate-400">
              Data kosong
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex justify-between items-center mt-6 text-sm text-slate-500">
    <div class="flex items-center gap-2">
        <span>Showing</span>
        <select
        v-model="perPage"
        @change="changePerPage"
        class="border border-slate-200 dark:border-slate-600
                bg-white dark:bg-slate-800
                text-slate-700 dark:text-slate-200
                rounded-lg px-2 py-1"
        >
        <option :value="5">5</option>
        <option :value="10">10</option>
        <option :value="15">15</option>
        <option :value="20">20</option>
        </select>
        <span>items per page</span>
    </div>

    <div class="flex items-center gap-1">
        <button
        class="px-3 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40"
        :disabled="currentPage === 1"
        @click="changePage(currentPage - 1)"
        >
        Previous
        </button>

        <button
        v-for="page in pages"
        :key="page"
        @click="changePage(page)"
        class="px-3 py-1 rounded-lg transition"
        :class="page === currentPage
            ? 'bg-black text-white'
            : 'hover:bg-slate-100 dark:hover:bg-slate-700'"
        >
        {{ page }}
        </button>

        <button
        class="px-3 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40"
        :disabled="currentPage === lastPage"
        @click="changePage(currentPage + 1)"
        >
        Next
        </button>
    </div>
    </div>

    <div v-if="showForm" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div class="bg-white dark:bg-slate-800 rounded-xl p-6 w-[420px]">
        <h2 class="text-lg font-semibold mb-4 dark:text-white">
          {{ isEdit ? "Edit Anggota" : "Tambah Anggota" }}
        </h2>

        <div class="space-y-3">
          <input v-model="form.name" placeholder="Nama" class="input" />
          <input v-model="form.email" placeholder="Email" class="input" />
          <input
            v-model="form.password"
            type="password"
            :placeholder="isEdit ? 'Password (opsional)' : 'Password'"
            class="input"
          />
          <input v-model="form.position" placeholder="Jabatan" class="input" />
          <input v-model="form.department" placeholder="Department" class="input" />
        </div>

        <div class="flex justify-end gap-3 mt-6">
          <button class="btn btn-outline" @click="showForm = false">
            Batal
          </button>
          <button class="btn btn-primary" @click="saveMember">
            Simpan
          </button>
        </div>
      </div>
    </div>
  </div>

  <div v-if="showImport" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
  <div class="bg-white dark:bg-slate-800 rounded-xl p-6 w-[420px]">
    <h2 class="text-lg font-semibold mb-4 dark:text-white">
      Import Anggota
    </h2>

    <input
      type="file"
      accept=".csv,.xlsx"
      @change="onFileChange"
      class="input"
    />

    <p class="text-xs text-slate-500 mt-2">
      Format: name, email, password, position, department
    </p>

    <div class="flex justify-end gap-3 mt-6">
      <button class="btn btn-outline" @click="showImport = false">
        Batal
      </button>
      <button
        class="btn btn-primary"
        :disabled="importing"
        @click="importMembers"
      >
        {{ importing ? "Mengimpor..." : "Import" }}
      </button>
    </div>
  </div>
</div>
</template>