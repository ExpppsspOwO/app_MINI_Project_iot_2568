<template>
  <div>
    <v-sheet border rounded>
      <v-data-table
        :headers="headers"
        :items="books"
        :hide-default-footer="books.length < 11"
      >
        <template v-slot:top>
          <v-toolbar flat>
            <v-toolbar-title>
              <v-icon
                color="medium-emphasis"
                icon="mdi-book-multiple"
                size="x-small"
                start
              ></v-icon>
              สมาชิก
            </v-toolbar-title>
            <v-spacer></v-spacer>
            <v-btn color="warning" @click="logout"> Logout </v-btn>

            <v-btn
              class="me-2"
              prepend-icon="mdi-plus"
              rounded="lg"
              text="เพิ่มสมาชิก"
              border
              @click="add"
            ></v-btn>
          </v-toolbar>
        </template>

        <template v-slot:item.actions="{ item }">
          <div class="d-flex ga-2 justify-end">
            <v-icon
              color="medium-emphasis"
              icon="mdi-pencil"
              size="small"
              @click="edit(item.id)"
            ></v-icon>
            <v-icon
              color="medium-emphasis"
              icon="mdi-delete"
              size="small"
              @click="remove(item.id)"
            ></v-icon>
          </div>
        </template>

        <template v-slot:no-data>
          <v-btn
            prepend-icon="mdi-backup-restore"
            rounded="lg"
            text="Reset data"
            variant="text"
            border
            @click="reset"
          ></v-btn>
        </template>
      </v-data-table>
    </v-sheet>

    <v-dialog v-model="dialog" max-width="500">
      <v-card
        :subtitle="`${isEditing ? 'Update' : 'Create'} your favorite user`"
        :title="`${isEditing ? 'Edit' : 'Add'} a User`"
      >
        <template v-slot:text>
          <v-row>
            <v-col cols="12">
              <v-text-field v-model="record.id" label="ID" disabled></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="record.email" label="email"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="record.password"
                label="password"
              ></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="record.status" label="status"></v-text-field>
            </v-col>
             <v-col cols="12" md="6">
              <v-text-field v-model="record.dep" label="dep"></v-text-field>
            </v-col>

          </v-row>
        </template>

        <v-divider></v-divider>

        <v-card-actions class="bg-surface-light">
          <v-btn text="Cancel" variant="plain" @click="dialog = false"></v-btn>

          <v-spacer></v-spacer>

          <v-btn text="Save" @click="save"></v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import axios from "axios";
import { onMounted } from "vue";

export default {
  data() {
    return {
      DEFAULT_RECORD: { id: "", email: "", password: "", status: "", dep: "" },
      books: [], // เปลี่ยนชื่อเป็น users เพื่อให้สื่อความหมายมากขึ้น
      record: {
        id: "",
        email: "",
        password: "",
        status: "",
        dep: "",
      },
      dialog: false,
      isEditing: false,
      headers: [
        { title: "ID", key: "id", align: "start" },
        { title: "E-mail", key: "email" },
        { title: "password", key: "password" },
        { title: "status", key: "status", align: "end" },
        { title: "dep", key: "dep", align: "end" },
        { title: "Actions", key: "actions", align: "end", sortable: false },
      ],
    };
  },

  async mounted() {
    await this.fetchUsers();
  },

  methods: {
    async fetchUsers() {
      const token = localStorage.getItem("token");

      if (!token) {
        this.$router.push("/login");
        return;
      }
      
      try {
        const baseUrl = "http://localhost:7000";
        const response = await axios.get(`${baseUrl}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        // ข้อมูลที่ได้จาก Backend จะอยู่ใน response.data
        this.books = response.data;
        console.log("Fetched data:", this.books);

      } catch (error) {
        console.error("Error fetching data:", error);
        // แสดงข้อความแจ้งเตือนผู้ใช้เมื่อเกิดข้อผิดพลาด
        if (error.response && error.response.status === 403) {
           alert("Session expired or invalid token. Please login again.");
           this.$router.push("/login");
        }
      }
    },

    logout() {
      localStorage.removeItem("token");
      this.$router.push("/login");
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
      const confirmed = confirm("คุณแน่ใจที่จะลบข้อมูลนี้ใช่ไหม?");
      if (!confirmed) return;
      
      try {
        const response = await axios.post(`http://localhost:7000/delete-user/${id}`);
        console.log(response.data);
        // เมื่อลบสำเร็จ ให้ดึงข้อมูลใหม่มาแสดง
        await this.fetchUsers(); 
        
      } catch (error) {
        console.error("Error deleting user:", error);
        alert("ไม่สามารถลบข้อมูลได้");
      }
    },
    async save() {
      // เพิ่ม logic สำหรับการแก้ไข/เพิ่มข้อมูล
      // ...
      this.dialog = false;
    },
    reset() {
      this.dialog = false;
      this.record = { ...this.DEFAULT_RECORD };
      this.books = []; // ให้ books เป็น array ว่างเมื่อกด Reset
    },
  },
};
</script>