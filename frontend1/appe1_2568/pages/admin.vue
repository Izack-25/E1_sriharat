<template>
  <v-container>
    <v-row class="mb-4 align-center">
      <v-col>
        <h1 class="text-h4 font-weight-bold text-primary">Admin Dashboard</h1>
        <div class="text-subtitle-1 text-medium-emphasis">จัดการข้อมูลผู้ใช้งานทั้งหมด</div>
      </v-col>
    </v-row>

    <v-row class="mb-2">
      <v-col cols="12" md="4">
        <v-select 
          v-model="selectedRole" 
          :items="roleOptions" 
          label="กรองตามตำแหน่ง (Role)" 
          clearable
          prepend-inner-icon="mdi-filter" 
          variant="outlined" 
          density="compact" 
          hide-details
          @update:model-value="fetchData"
        ></v-select>
      </v-col>
    </v-row>

    <v-sheet border rounded elevation="2">
      <v-data-table :headers="headers" :items="users" :loading="loading">
        <template v-slot:top>
          <v-toolbar flat color="white">
            <v-toolbar-title class="text-h6">รายชื่อผู้ใช้งาน ({{ users.length }})</v-toolbar-title>
            <v-spacer></v-spacer>

            <v-btn color="error" variant="outlined" class="mr-3" @click="confirmLogout">
              <v-icon start>mdi-logout</v-icon> ออกจากระบบ
            </v-btn>

            <v-btn color="primary" variant="flat" @click="add">
              <v-icon start>mdi-plus-circle</v-icon> เพิ่มผู้ใช้ใหม่
            </v-btn>
          </v-toolbar>
        </template>

        <template v-slot:item.role="{ value }">
          <v-chip :color="getRoleColor(value)" size="small" label class="font-weight-bold">
            {{ value.toUpperCase() }}
          </v-chip>
        </template>

        <template v-slot:item.actions="{ item }">
          <div class="d-flex ga-2 justify-end">
            <v-btn icon="mdi-pencil" size="x-small" color="blue-lighten-1" variant="text" @click="edit(item)"></v-btn>
            <v-btn icon="mdi-delete" size="x-small" color="red-lighten-1" variant="text" @click="remove(item.id)"></v-btn>
          </div>
        </template>
      </v-data-table>
    </v-sheet>

    <v-dialog v-model="dialog" max-width="600" persistent>
      <v-card>
        <v-card-title class="bg-primary text-white pa-4">
          <span class="text-h5">{{ isEditing ? '✏️ แก้ไขข้อมูลผู้ใช้' : '➕ เพิ่มผู้ใช้ใหม่' }}</span>
        </v-card-title>

        <v-card-text class="pt-4">
          <v-container>
            <v-row dense>
              <v-col cols="12" sm="6" v-if="isEditing">
                <v-text-field v-model="formModel.id" label="User ID" readonly variant="filled" density="compact"></v-text-field>
              </v-col>

              <v-col cols="12" :sm="isEditing ? 6 : 12">
                <v-text-field v-model="formModel.email" label="Email (ชื่อผู้ใช้)" variant="outlined" density="compact"></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field 
                  v-model="formModel.password_hash" 
                  label="Password (รหัสผ่าน)" 
                  type="text"
                  hint="ถ้าไม่ใส่ ระบบจะตั้งเป็น 123456"
                  persistent-hint
                  variant="outlined" 
                  density="compact"
                ></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                 <v-select 
                  v-model="formModel.role" 
                  label="Role (ตำแหน่ง)" 
                  :items="roleOptions"
                  variant="outlined" 
                  density="compact"
                ></v-select>
              </v-col>

              <v-col cols="12">
                <v-text-field v-model="formModel.name_th" label="ชื่อ-นามสกุล" variant="outlined" density="compact"></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field v-model="formModel.department_id" label="รหัสแผนก" variant="outlined" density="compact"></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field v-model="formModel.org_group_id" label="รหัสกลุ่มงาน" variant="outlined" density="compact"></v-text-field>
              </v-col>
            </v-row>
          </v-container>
        </v-card-text>

        <v-card-actions class="pa-4">
          <v-spacer></v-spacer>
          <v-btn color="grey-darken-1" variant="text" size="large" @click="dialog = false">ยกเลิก</v-btn>
          <v-btn color="primary" variant="elevated" size="large" @click="save" :loading="saving">บันทึกข้อมูล</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'

const router = useRouter()

// --- State Variables ---
const users = ref([])
const loading = ref(false)
const saving = ref(false)
const selectedRole = ref(null)
const dialog = ref(false)
const roleOptions = ['admin', 'evaluator', 'evaluatee']

// แบบฟอร์ม
const defaultForm = {
  id: null,
  email: '',
  name_th: '',
  role: 'evaluatee', // Default role
  department_id: '',
  org_group_id: '',
  password_hash: '' 
}
const formModel = ref({ ...defaultForm })
const isEditing = computed(() => !!formModel.value.id)

// หัวตาราง
const headers = [
  { title: 'ID', key: 'id', align: 'start', width: '80px' },
  { title: 'Email', key: 'email', align: 'start' },
  { title: 'ชื่อ-นามสกุล', key: 'name_th', align: 'start' },
  { title: 'ตำแหน่ง', key: 'role', align: 'center' },
  { title: 'แผนก', key: 'department_id', align: 'center' },
  { title: 'กลุ่ม', key: 'org_group_id', align: 'center' },
  { title: 'จัดการ', key: 'actions', align: 'end', sortable: false },
]

// --- Helper Functions ---
function getRoleColor(role) {
  if (role === 'admin') return 'red'
  if (role === 'evaluator') return 'orange'
  if (role === 'evaluatee') return 'green'
  return 'grey'
}

// --- Auth & Lifecycle ---
// ... import ต่างๆ เหมือนเดิม

onMounted(() => {
  // 1. ดึงข้อมูล User จาก LocalStorage
  // const token = localStorage.getItem('token') // <--- ลบบรรทัดนี้ หรือไม่ต้องสนใจมัน
  const userDataStr = localStorage.getItem('user_data')

  // 2. ** แก้ไขเงื่อนไขตรงนี้ ** // เช็คแค่ว่า "ถ้าไม่มีข้อมูล User" ให้ดีดกลับ (เอา !token ออก)
  if (!userDataStr) {
    alert('กรุณาเข้าสู่ระบบก่อน')
    router.push('/login')
    return
  }

  const user = JSON.parse(userDataStr)
  currentUserId.value = user.id 

  // เช็ค Role เพิ่มเติม (ถ้าไม่ใช่ evaluatee ให้ดีดออก)
  if (user.role !== 'evaluatee' && user.role !== 'admin') {
     alert('คุณไม่มีสิทธิ์เข้าถึงหน้านี้')
     router.push('/login')
     return
  }

  fetchData()
})

// ... ฟังก์ชันอื่นๆ เหมือนเดิม

function checkAuthAndRole() {
  const token = localStorage.getItem('token')
  const userDataStr = localStorage.getItem('user_data')

  // 1. เช็คว่ามี Token ไหม
  if (!token || !userDataStr) {
    alert('กรุณาเข้าสู่ระบบก่อน')
    router.push('/login')
    return
  }

  // 2. เช็คว่าเป็น Admin ไหม (สำคัญมากสำหรับหน้านี้)
  const user = JSON.parse(userDataStr)
  if (user.role !== 'admin') {
    alert('⛔️ คุณไม่มีสิทธิ์เข้าถึงหน้านี้ (เฉพาะ Admin)')
    router.push('/') // ดีดกลับไปหน้าแรก หรือหน้า User ทั่วไป
    return
  }

  // ถ้าผ่านหมด ให้โหลดข้อมูล
  async function fetchData() {
  loading.value = true
  try {
    // const token = localStorage.getItem('token') // <--- ไม่ต้องใช้
    // const config = { headers: { Authorization: `Bearer ${token}` } } // <--- ไม่ต้องใช้

    // เรียก API แบบไม่ต้องส่ง Header Token (เพราะ Backend เราไม่ได้ตรวจ)
    const response = await axios.get("http://localhost:7000/api/alluser/allusers")
    
    const allUsers = response.data.list || []
    users.value = allUsers.filter(u => u.id === currentUserId.value)

  } catch (error) {
    console.error(error)
    // if (error.response && error.response.status === 401) ... // <--- ลบการเช็ค 401 ออก เพราะเราไม่ได้ใช้ Token
  } finally {
    loading.value = false
  }
} }

// --- API Actions ---

// 1. ดึงข้อมูล Users
async function fetchData() {
  loading.value = true
  try {
    let url = "http://localhost:7000/api/alluser/allusers"
    if (selectedRole.value) {
      url += `?role=${selectedRole.value}`
    }
    
    // ส่ง Token ไปด้วย (เผื่อ Backend ในอนาคตใช้)
    const token = localStorage.getItem('token')
    const config = { headers: { Authorization: `Bearer ${token}` } }

    const response = await axios.get(url, config)
    users.value = response.data.list || []
  } catch (error) {
    console.error(error)
    // เช็ค Token หมดอายุ
    if (error.response && error.response.status === 401) {
       alert("Session หมดอายุ กรุณาเข้าสู่ระบบใหม่")
       router.push('/login')
    }
  } finally {
    loading.value = false
  }
}

// 2. เปิด Modal
function add() {
  formModel.value = { ...defaultForm } // ล้างค่าเก่า
  dialog.value = true
}

function edit(item) {
  // copy ข้อมูลมาใส่ฟอร์ม (ระวังเรื่อง password ไม่ควรเอาค่าเก่าที่เป็น hash มาโชว์)
  formModel.value = { ...item, password_hash: '' } // เคลียร์ช่องรหัสผ่านให้ว่าง ไว้กรอกใหม่ถ้าต้องการเปลี่ยน
  dialog.value = true
}

// 3. บันทึก (Create / Update)
async function save() {
  saving.value = true
  try {
    // เตรียม payload
    const payload = { ...formModel.value }
    
    // แปลงชื่อ field ให้ตรงกับ Backend (password_hash -> password)
    // เพราะ API ที่เราแก้กันล่าสุด รับค่า 'password' ใน body
    payload.password = payload.password_hash 
    
    if (isEditing.value) {
      // Update
      await axios.put(`http://localhost:7000/api/alluser/${payload.id}`, payload)
      alert('แก้ไขข้อมูลสำเร็จ ✅')
    } else {
      // Create
      await axios.post('http://localhost:7000/api/alluser/createallUser', payload)
      alert('เพิ่มผู้ใช้สำเร็จ ✅')
    }
    
    dialog.value = false
    fetchData() // โหลดตารางใหม่

  } catch (error) {
    console.error(error)
    alert(`เกิดข้อผิดพลาด: ${error.response?.data?.message || error.message}`)
  } finally {
    saving.value = false
  }
}

// 4. ลบข้อมูล
async function remove(id) {
  if (!confirm('⚠️ คุณแน่ใจหรือไม่ที่จะลบผู้ใช้นี้? การกระทำนี้ไม่สามารถย้อนกลับได้')) return

  try {
    await axios.delete(`http://localhost:7000/api/alluser/${id}`)
    // ลบในตาราง Client side เลยไม่ต้องโหลดใหม่ (UI ลื่นขึ้น)
    users.value = users.value.filter(u => u.id !== id)
    // หรือจะใช้ fetchData() ก็ได้
  } catch (error) {
    console.error(error)
    alert("ลบไม่สำเร็จ")
  }
}
</script>