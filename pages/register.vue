<template>
  <v-container class="d-flex justify-center align-center fill-height">
    <v-card elevation="10" max-width="500" class="pa-8 rounded-xl w-100">
      <v-card-title class="text-h4 font-weight-bold text-center mb-6">
        <v-icon start color="primary" size="36">mdi-account-plus</v-icon>
        สมัครสมาชิก
      </v-card-title>

      <v-form>
        <v-text-field v-model="form.email" label="อีเมล" prepend-inner-icon="mdi-email" type="email" outlined
          density="comfortable" class="mb-4" required />

        <v-text-field v-model="form.password" label="รหัสผ่าน" prepend-inner-icon="mdi-lock" type="password" outlined
          density="comfortable" class="mb-4" required />

        <v-text-field v-model="form.dep" label="แผนก" prepend-inner-icon="mdi-office-building" outlined
          density="comfortable" class="mb-4" />

        <v-file-input label="เลือกรูปโปรไฟล์" accept="image/*" prepend-icon="mdi-camera" @change="onFileChange" outlined
          density="comfortable" class="mb-6" />

        <v-btn color="success" block size="large" @click="register">
          <v-icon start>mdi-check</v-icon>
          สมัครสมาชิก
        </v-btn>

        <v-btn variant="text" block class="mt-2" color="grey" @click="$router.push('/login')">
          <v-icon start>mdi-arrow-left</v-icon>
          กลับไปหน้าเข้าสู่ระบบ
        </v-btn>
      </v-form>
    </v-card>
  </v-container>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      form: {
        email: "",
        password: "",
        dep: "",
        image: null,
      },
    };
  },
  methods: {
    onFileChange(event) {
      // Use event.target.files for reliability
      const file = event.target.files[0];
      this.form.image = file || null;
    },
    async register() {
      try {
        const formData = new FormData();
        formData.append("email", this.form.email);
        formData.append("password", this.form.password);
        formData.append("status", "0"); // Hardcode '0' for unverified status
        
        // Ensure 'dep' is not an empty string if it's null or undefined
        formData.append("dep", this.form.dep || ""); 

        if (this.form.image) {
          formData.append("photo", this.form.image); 
        }

        const response = await axios.post("http://localhost:7000/insert", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });

        console.log("✔ สมัครสำเร็จ:", response.data);
        alert("สมัครสมาชิกสำเร็จ!");
        this.$router.push("/login");
      } catch (err) {
        console.error("❌ สมัครไม่สำเร็จ:", err);
        alert("เกิดข้อผิดพลาดในการสมัครสมาชิก");
      }
    }
  },
};
</script>

<style scoped>
.fill-height {
  min-height: 100vh;
}
</style>
