<script setup>
import { ref, onMounted, computed } from "vue";
import api from "@/api/axios";

const inventories = ref([]);
const loading = ref(true);
const showForm = ref(false);
const isEdit = ref(false);
const members = ref([]);
const perPage = ref(5);
const currentPage = ref(1);
const lastPage = ref(1);
const total = ref(0);

const search = ref("");
let searchTimeout = null;

const showImport = ref(false);
const importFile = ref(null);
const importing = ref(false);

const onImportFileChange = (e) => {
  importFile.value = e.target.files[0];
};

const formatStatus = (status) => {
  if (!status) return "-";

  return status
    .replace("_", " ")
    .replace(/\b\w/g, l => l.toUpperCase());
};


const importInventories = async () => {
  if (!importFile.value) {
    alert("Pilih file terlebih dahulu");
    return;
  }

  const formData = new FormData();
  formData.append("file", importFile.value);

  importing.value = true;
  try {
    await api.post("/inventories/import", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    showImport.value = false;
    importFile.value = null;
    await fetchInventories();
  } catch (err) {
    console.error(err);
    alert("Gagal import inventory");
  } finally {
    importing.value = false;
  }
};

const fetchMembers = async () => {
  try {
    const res = await api.get("/members");
    members.value = res.data.data;
  } catch (err) {
    console.error("Gagal load members", err);
  }
};

const form = ref({
  id: null,
  name: "",
  type: "",
  serial_number: "",
  specification: "",
  status: "baik",
  assigned_to: null,
  department: "",
});

const fetchInventories = async () => {
  loading.value = true;
  try {
    const res = await api.get("/inventories", {
      params: {
        per_page: perPage.value,
        page: currentPage.value,
        search: search.value,
      },
    });

    inventories.value = res.data.data;
    currentPage.value = res.data.meta.current_page;
    lastPage.value = res.data.meta.last_page;
    total.value = res.data.meta.total;
  } finally {
    loading.value = false;
  }
};

const changePage = (page) => {
  if (page < 1 || page > lastPage.value) return;
  currentPage.value = page;
  fetchInventories();
};

const changePerPage = () => {
  currentPage.value = 1;
  fetchInventories();
};

const pages = computed(() => {
  const range = [];
  for (let i = 1; i <= lastPage.value; i++) {
    range.push(i);
  }
  return range;
});

const onSearch = () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
    fetchInventories();
  }, 400);
};


onMounted(fetchInventories);

const openAdd = async () => {
  isEdit.value = false;
  showForm.value = true;

  await fetchMembers();

  form.value = {
    id: null,
    name: "",
    type: "",
    serial_number: "",
    specification: "",
    status: "baik",
    member_id: null,
    department: "",
  };
};

const openEdit = async (item) => {
  isEdit.value = true;
  showForm.value = true;

  await fetchMembers();

  form.value = {
    ...item,
    member_id: item.member?.id ?? null,
  };
};

const onMemberChange = () => {
  const selected = members.value.find(
    (m) => m.id === form.value.member_id
  );

  if (selected) {
    form.value.department = selected.department;
  }
};

const saveInventory = async () => {
  try {
    if (isEdit.value) {
      await api.put(`/inventories/${form.value.id}`, form.value);
    } else {
      await api.post("/inventories", form.value);
    }

    showForm.value = false;
    await fetchInventories();
  } catch (err) {
    console.error(err);
  }
};

const deleteInventory = async (id) => {
  if (!confirm("Yakin hapus data ini?")) return;

  await api.delete(`/inventories/${id}`);
  await fetchInventories();
};
</script>


<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="text-lg font-semibold text-slate-800 dark:text-slate-100">Data Inventaris</h1>

      <div class="flex items-center gap-3">
        <div class="relative">
          <input
            v-model="search"
            @input="onSearch"
            type="text"
            placeholder="Search inventory..."
            class="w-[260px] pl-10 pr-4 py-2 rounded-full bg-slate-100 text-slate-700
                  border border-slate-200 placeholder:text-slate-400
                  dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700
                  dark:placeholder:text-slate-500
                  focus:outline-none focus:ring-2 focus:ring-slate-300
                  dark:focus:ring-slate-600"
          />
          <span class="absolute left-4 top-2.5 text-slate-400 dark:text-slate-500">🔍</span>
        </div>


        <button class="btn btn-primary" @click="openAdd">
          + Tambah Data
        </button>
        <button
          class="btn btn-outline"
          @click="showImport = true"
        >
          ⬆ Import Inventory
        </button>

      </div>
    </div>

    <!-- Table -->
    <div class="card bg-white dark:bg-slate-800">
      <table class="table">
        <thead class="table-head">
          <tr>
            <th class="table-th">No</th>
            <th class="table-th">Inventaris ID</th>
            <th class="table-th">Barang</th>
            <th class="table-th">Type</th>
            <th class="table-th">Serial Number</th>
            <th class="table-th">Spesifikasi</th>
            <th class="table-th">Status</th>
            <th class="table-th">Assign</th>
            <th class="table-th">Department</th>
            <th class="table-th text-center">Action</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(item, i) in inventories" :key="item.id" class="table-row">
            <td class="table-td">{{ i + 1 }}.</td>
            <td class="table-td">{{ item.inventory_code }}</td>
            <td class="table-td">{{ item.name }}</td>
            <td class="table-td">{{ item.type }}</td>
            <td class="table-td">{{ item.serial_number }}</td>
            <td class="table-td">{{ item.specification }}</td>

            <td class="table-td">
              <span
                class="badge"
                :class="{
                  'badge-success': item.status === 'baik',
                  'badge-danger': item.status === 'rusak',
                  'badge-neutral': item.status === 'tidak_dipakai',
                  'badge-warning': item.status === 'dilelang',
                }"
              >
                {{ formatStatus(item.status) }}
              </span>
            </td>

            <td class="table-td">
              <span class="badge badge-success">
                {{ item.member?.name ?? "-" }}
              </span>
            </td>

            <td class="table-td">{{ item.department ?? "-" }}</td>

            <td class="table-td text-center space-x-2">
              <button class="btn btn-outline" @click="openEdit(item)">Edit</button>
              <button class="btn btn-outline text-red-500" @click="deleteInventory(item.id)">
                Hapus
              </button>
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
    </div>

    <div
      v-if="showForm"
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
    >
      <div class="bg-white dark:bg-slate-800 rounded-xl p-6 w-[420px]">
        <h2 class="text-lg font-semibold mb-4 dark:text-white">
          {{ isEdit ? "Edit Inventory" : "Tambah Inventory" }}
        </h2>

        <div class="space-y-3">
      <input v-model="form.name" placeholder="Nama Barang" class="input" />
      <input v-model="form.type" placeholder="Type" class="input" />
      <input v-model="form.serial_number" placeholder="Serial Number" class="input" />
      <input v-model="form.specification" placeholder="Spesifikasi" class="input" />

      <select
        v-model="form.member_id"
        @change="onMemberChange"
        class="input"
      >
        <option value="">-- Pilih Anggota --</option>
        <option
          v-for="member in members"
          :key="member.id"
          :value="member.id"
        >
          {{ member.name }} ({{ member.department }})
        </option>
      </select>

      <input
        v-model="form.department"
        placeholder="Department"
        class="input bg-slate-100 dark:bg-slate-700"
        readonly
      />

      <select v-model="form.status" class="input">
        <option value="baik">Baik</option>
        <option value="rusak">Rusak</option>
        <option value="dilelang">Dilelang</option>
        <option value="tidak_dipakai">Tidak Dipakai</option>
      </select>
    </div>

    <div class="flex justify-end gap-3 mt-6">
      <button class="btn btn-outline" @click="showForm = false">Batal</button>
      <button class="btn btn-primary" @click="saveInventory">
        Simpan
      </button>
    </div>
  </div>
</div>

<div v-if="showImport" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
  <div class="bg-white dark:bg-slate-800 rounded-xl p-6 w-[420px]">
    <h2 class="text-lg font-semibold mb-4 dark:text-white">
      Import Inventory
    </h2>

    <input
      type="file"
      accept=".csv,.xlsx"
      @change="onImportFileChange"
      class="input"
    />

    <p class="text-xs text-slate-500 mt-2 leading-relaxed">
      Format kolom:<br />
      <b>name, type, serial_number, specification, status, member_email</b>
    </p>

    <div class="flex justify-end gap-3 mt-6">
      <button class="btn btn-outline" @click="showImport = false">
        Batal
      </button>
      <button
        class="btn btn-primary"
        :disabled="importing"
        @click="importInventories"
      >
        {{ importing ? "Mengimpor..." : "Import" }}
      </button>
    </div>
  </div>
</div>
</template>