<template>
  <v-container class="d-flex justify-center align-center" style="min-height: 100dvh;">
    
    <v-sheet 
      :width="mobile ? '100%' : '450'" 
      :elevation="mobile ? 0 : 3" 
      :class="mobile ? 'pa-4' : 'pa-8'"
      rounded="lg" 
      border
    >
      <div class="text-center mb-6">
        <v-icon color="success" size="64" icon="mdi-account-circle-outline" class="mb-2"></v-icon>
        <h2 class="text-h5 font-weight-bold">สร้างบัญชีใหม่</h2>
        <p class="text-body-2 text-grey">กรอกข้อมูลด้านล่างเพื่อเริ่มใช้งานระบบ</p>
      </div>

      <v-form @submit.prevent="onRegister" ref="registerForm">
        <v-text-field 
          v-model="form.name_th" 
          label="ชื่อ-นามสกุล" 
          prepend-inner-icon="mdi-account"
          variant="outlined" 
          density="comfortable"
          placeholder="ภาษาไทย"
          class="mb-2"
        ></v-text-field>

        <v-text-field 
          v-model="form.email" 
          label="อีเมล" 
          prepend-inner-icon="mdi-email"
          type="email"
          variant="outlined" 
          density="comfortable"
          placeholder="example@mail.com"
          class="mb-2"
        ></v-text-field>

        <v-text-field 
          v-model="form.password" 
          label="รหัสผ่าน" 
          prepend-inner-icon="mdi-lock"
          :append-inner-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
          @click:append-inner="showPassword = !showPassword"
          :type="showPassword ? 'text' : 'password'" 
          variant="outlined" 
          density="comfortable"
          class="mb-2"
        ></v-text-field>
        
        <v-select 
          v-model="form.role" 
          :items="[
            { title: 'ผู้รับการประเมิน (Evaluatee)', value: 'evaluatee' },
            { title: 'ผู้ประเมิน (Evaluator)', value: 'evaluator' }
          ]" 
          label="ประเภทผู้ใช้"
          prepend-inner-icon="mdi-briefcase-variant"
          variant="outlined" 
          density="comfortable"
        ></v-select>

        <v-btn 
          block 
          color="success" 
          size="large" 
          class="mt-6 text-subtitle-1 font-weight-bold" 
          type="submit" 
          :loading="loading"
          elevation="2"
        >
          ยืนยันการสมัคร
        </v-btn>
        
        <v-divider class="my-6"></v-divider>

        <v-btn 
          block 
          variant="text" 
          color="primary"
          @click="$router.push('/login')"
        >
          มีบัญชีอยู่แล้ว? <span class="ml-1 font-weight-bold">เข้าสู่ระบบ</span>
        </v-btn>
      </v-form>
    </v-sheet>
  </v-container>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

const router = useRouter()
const { mobile } = useDisplay() // ตรวจสอบสถานะหน้าจอมือถือ

const loading = ref(false)
const showPassword = ref(false)

const form = ref({
  name_th: '',
  email: '',
  password: '',
  role: 'evaluatee',
  department_id: 1,  
  org_group_id: 1    
})

async function onRegister() {
  if (!form.value.name_th || !form.value.email || !form.value.password) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน')
    return
  }

  loading.value = true
  try {
    await axios.post('http://localhost:7000/api/alluser/createallUser', form.value)
    alert('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ')
    router.push('/login')
  } catch (error) {
    const errorMsg = error.response?.data?.message || error.message
    alert('สมัครไม่สำเร็จ: ' + errorMsg)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* ใช้พื้นหลังสีอ่อนๆ เพื่อให้ Form ดูเด่นขึ้น */
.v-container {
  background-color: #f5f5f5;
}

/* ปรับแต่งฟอนต์หรือสไตล์เพิ่มเติมได้ที่นี่ */
</style>