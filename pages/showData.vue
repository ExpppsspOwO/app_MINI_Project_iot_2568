<template>
  <v-container class="py-6">
    <v-card elevation="4" class="rounded-xl">
      <v-toolbar flat color="blue-grey-darken-4" class="rounded-t-xl">
        <v-toolbar-title class="text-white">
          <v-icon start color="amber" size="20">mdi-account-group</v-icon>
          รายชื่อสมาชิก
        </v-toolbar-title>
        <v-spacer></v-spacer>
      </v-toolbar>

      <v-data-table
        :headers="headers"
        :items="books"
        class="elevation-0"
        :hide-default-footer="books.length < 11"
        density="comfortable"
        height="500"
        fixed-header
      >
        <template v-slot:item.pic="{ item }">
          <v-avatar size="60">
            <v-img :src="`http://localhost:7000/uploads/${item.pic}`" />
          </v-avatar>
        </template>

        <template v-slot:item.actions="{ item }">
          <v-btn icon="mdi-pencil" variant="text" color="blue" @click="edit(item.id)" />
          <v-btn icon="mdi-delete" variant="text" color="red" @click="remove(item.id)" />
        </template>

        <template v-slot:no-data>
          <v-alert type="warning" text class="my-4">ไม่มีข้อมูลสมาชิก</v-alert>
        </template>
        <template v-slot:bottom>
          <v-toolbar flat color="blue-grey-darken-4" class="rounded-b-xl">
            <v-spacer></v-spacer>
            <v-btn variant="flat" color="error" @click="$router.push('/')" class="me-2">
              <v-icon start>mdi-arrow-left</v-icon>
              กลับหน้าหลัก
            </v-btn>
            <v-btn variant="flat" color="success" prepend-icon="mdi-plus" @click="add" rounded="lg">
              เพิ่มสมาชิก
            </v-btn>
          </v-toolbar>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="600">
      <v-card class="pa-4 rounded-lg">
        <v-card-title>
          <v-icon start color="primary">mdi-account-edit</v-icon>
          {{ isEditing ? "แก้ไขสมาชิก" : "เพิ่มสมาชิกใหม่" }}
        </v-card-title>
        <v-divider class="mb-4" />
        <v-form>
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field v-model="record.email" label="อีเมล" required />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="record.password" label="รหัสผ่าน" type="password" required />
            </v-col>
            <v-col cols="12" md="6">
              <v-select v-model="record.status" :items="['0', '1']" label="สถานะ (0 = ยังไม่ยืนยัน, 1 = ยืนยันแล้ว)" required />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="record.dep" label="แผนก (dep)" required />
            </v-col>
            <v-col cols="12">
              <v-img v-if="record.pic" :src="`http://localhost:7000/uploads/${record.pic}`" max-width="100" class="mb-2 rounded" />
              <v-file-input label="เลือกรูปโปรไฟล์" accept="image/*" prepend-icon="mdi-camera" @change="onDialogFileChange($event)" />
            </v-col>
          </v-row>
        </v-form>
        <v-card-actions class="justify-end">
          <v-btn variant="text" @click="dialog = false">ยกเลิก</v-btn>
          <v-btn color="primary" @click="save">บันทึก</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import axios from "axios";
import { onMounted, ref, shallowRef } from "vue";
import { useDate } from "vuetify";

export default {
  data() {
    const adapter = useDate();
    return {
      adapter,
      DEFAULT_RECORD: { id: "", email: "", password: "", status: "", dep: "", pic: "" },
      books: [],
      record: {
        id: "",
        email: "",
        password: "",
        status: "",
        dep: "",
        pic: "",
      },
      dialog: false,
      isEditing: false,
      dialogFile: null,
      headers: [
        { title: "รหัส", key: "id" },
        { title: "อีเมล", key: "email" },
        { title: "รหัสผ่าน", key: "password" },
        { title: "สถานะ", key: "status" },
        { title: "แผนก", key: "dep" },
        { title: "รูปภาพ", key: "pic" },
        { title: "การจัดการ", key: "actions", sortable: false },
      ],
    };
  },
  async mounted() {
    this.checkLoginAndFetchUsers();
  },
  methods: {
    async checkLoginAndFetchUsers() {
      const token = localStorage.getItem("token");
      if (!token) {
        this.$router.push("/login");
        return;
      }
      await this.fetchUsers();
    },
    async fetchUsers() {
      try {
        const token = localStorage.getItem("token");
        const baseUrl = "http://localhost:7000";
        const response = await axios.get(`${baseUrl}/users`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log("API Response =", response.data);
        this.books = response.data.rows;
      } catch (err) {
        console.error("❌ Fetch error:", err);
      }
    },
    logout() {
      localStorage.removeItem("token");
      this.$router.push("/login");
    },
    onDialogFileChange(file) {
      if (file instanceof Event) {
        const realFile = file.target?.files?.[0];
        this.dialogFile = realFile || null;
      } else if (file instanceof File) {
        this.dialogFile = file;
      } else if (Array.isArray(file) && file.length > 0) {
        this.dialogFile = file[0];
      } else {
        this.dialogFile = null;
      }
    },
    add() {
      this.isEditing = false;
      this.record = { ...this.DEFAULT_RECORD };
      this.dialog = true;
    },
    edit(id) {
      this.isEditing = true;
      const found = this.books.find((book) => book.id === id);
      this.record = { ...found };
      this.dialog = true;
    },
    async remove(id) {
      try {
        const response = await axios.delete(
          `http://localhost:7000/delete-user/${id}`
        );
        console.log("✔ Deleted", response.data);
        await this.fetchUsers();
      } catch (err) {
        console.error("❌ Delete error:", err);
      }
    },
    async save() {
      try {
        const formData = new FormData();
        formData.append("email", this.record.email);
        formData.append("password", this.record.password);
        formData.append("status", this.record.status);
        formData.append("dep", this.record.dep);

        if (this.dialogFile) {
          formData.append("photo", this.dialogFile);
        } else {
          formData.append("photoName", this.record.pic);
        }
        

        const url = this.isEditing
          ? `http://localhost:7000/edit-user/${this.record.id}`
          : `http://localhost:7000/insert`;

        const response = await axios.post(url, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        console.log(this.isEditing ? "✔ updated" : "✔ inserted", response.data);
        this.dialog = false;
        this.dialogFile = null;
        await this.fetchUsers();
      } catch (err) {
        console.error("❌ Save error:", err);
      }
    },
  },
};
</script>