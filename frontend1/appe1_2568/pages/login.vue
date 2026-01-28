<template>
  <v-container class="d-flex justify-center align-center login-bg" style="min-height: 100dvh;">
    
    <v-sheet 
      :width="mobile ? '100%' : '420'" 
      :elevation="mobile ? 0 : 8" 
      :class="mobile ? 'pa-4' : 'pa-10'"
      rounded="xl" 
      :border="!mobile"
    >
      
      <div class="text-center mb-8">
        <v-avatar color="primary" size="72" class="mb-4 elevation-2">
          <v-icon size="40" icon="mdi-shield-lock-outline" color="white"></v-icon>
        </v-avatar>
        <h2 class="text-h5 font-weight-bold text-primary">ยินดีต้อนรับ</h2>
        <p class="text-body-2 text-grey-darken-1">เข้าสู่ระบบเพื่อดำเนินการต่อ</p>
      </div>
      
      <v-form @submit.prevent="onLogin">
        <v-text-field 
          v-model="email" 
          label="อีเมล (Email)" 
          prepend-inner-icon="mdi-email-outline"
          variant="outlined"
          density="comfortable"
          color="primary"
          class="mb-3"
          placeholder="yourname@example.com"
          hide-details="auto"
        ></v-text-field>
        
        <v-text-field 
          v-model="password" 
          label="รหัสผ่าน (Password)" 
          :type="showPassword ? 'text' : 'password'" 
          prepend-inner-icon="mdi-lock-outline"
          :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
          @click:append-inner="showPassword = !showPassword"
          variant="outlined"
          density="comfortable"
          color="primary"
          class="mb-4"
          hide-details="auto"
        ></v-text-field>

        <v-btn 
          class="mt-2 text-subtitle-1 font-weight-bold" 
          block 
          color="primary" 
          size="x-large"
          type="submit" 
          :loading="loading"
          elevation="4"
          rounded="lg"
        >
          เข้าสู่ระบบ
        </v-btn>
      </v-form>

      <div class="mt-8">
        <div class="d-flex align-center mb-4">
          <v-divider></v-divider>
          <span class="mx-3 text-caption text-grey-lighten-1">หรือ</span>
          <v-divider></v-divider>
        </div>

        <v-btn 
          block 
          variant="outlined" 
          color="secondary" 
          size="large"
          rounded="lg"
          @click="goToRegister"
        >
          สมัครสมาชิกใหม่
        </v-btn>
      </div>

    </v-sheet>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

const { mobile } = useDisplay()
const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)
const showPassword = ref(false)

const goToRegister = () => {
  router.push('/register')
}

const onLogin = async () => {
  if (!email.value || !password.value) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    return;
  }

  loading.value = true;

  try {
    const res = await axios.post('http://localhost:7000/api/alluser/login/', {
      email: email.value,
      password: password.value
    })

    // เก็บข้อมูลลง LocalStorage
    localStorage.setItem('token', res.data.token || 'mock-token')
    localStorage.setItem('user_data', JSON.stringify(res.data.user))

    const role = res.data.user.role;

    // ระบบนำทางตามสิทธิ์ (Role-based Routing)
    if (role === 'admin') {
        router.push('/alldata');    
    } else if (role === 'evaluator') {
        router.push('/evaluator');  
    } else if (role === 'evaluatee') {
        router.push('/evaluatee');  
    } else {
        alert('ไม่พบสิทธิ์การใช้งาน');
    }

  } catch (err) {
    const message = err.response?.data?.message || 'การเชื่อมต่อเซิร์ฟเวอร์ขัดข้อง'
    alert('เข้าสู่ระบบไม่สำเร็จ: ' + message)
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-bg {
  /* ใส่ Gradient เบาๆ เพื่อให้หน้าดูแพงขึ้น */
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

/* ปรับระยะห่างบนมือถือเวลาคีย์บอร์ดเด้ง */
@media (max-width: 600px) {
  .v-container {
    align-items: flex-start !important;
    padding-top: 40px;
  }
}
</style>