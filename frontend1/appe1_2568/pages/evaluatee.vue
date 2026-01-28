<template>
  <v-container>
    <v-sheet border rounded class="pa-4 mb-4">
      <div class="d-flex align-center justify-space-between">
        <div>
          <h3 class="text-h6 text-sm-h5 font-weight-bold color-primary">
            <v-icon start icon="mdi-account-details" color="primary"></v-icon>
            ข้อมูลการทำงาน
          </h3>
          <p class="text-caption text-grey">จัดการข้อมูลและไฟล์หลักฐานของคุณ</p>
        </div>
        <v-btn 
          color="error" 
          :variant="mobile ? 'tonal' : 'text'" 
          :icon="mobile"
          @click="confirmLogout"
        >
          <v-icon v-if="mobile">mdi-logout</v-icon>
          <span v-else>ออกจากระบบ</span>
        </v-btn>
      </div>
    </v-sheet>

    <v-card v-if="mobile && users.length > 0" border flat class="mb-4">
      <v-list item-props lines="two">
        <v-list-item v-for="user in users" :key="user.id">
          <template v-slot:prepend>
            <v-avatar color="primary-lighten-4">
              <v-icon color="primary">mdi-account</v-icon>
            </v-avatar>
          </template>
          <v-list-item-title class="font-weight-bold">{{ user.name_th }}</v-list-item-title>
          <v-list-item-subtitle>แผนก: {{ user.department_id }} | ID: {{ user.id }}</v-list-item-subtitle>
          
          <v-divider class="my-3"></v-divider>
          
          <v-btn 
            block 
            color="primary" 
            prepend-icon="mdi-folder-open" 
            variant="elevated"
            @click="openManageDialog(user)"
          >
            จัดการไฟล์แนบ
          </v-btn>
        </v-list-item>
      </v-list>
    </v-card>

    <v-sheet v-else border rounded>
      <v-data-table :headers="headers" :items="users" :loading="loading" hide-default-footer>
        <template v-slot:item.role="{ value }">
          <v-chip color="green" size="small" label class="text-uppercase">{{ value }}</v-chip>
        </template>

        <template v-slot:item.manage_action="{ item }">
          <v-btn 
            color="primary" 
            size="small" 
            prepend-icon="mdi-folder-open"
            variant="flat"
            @click="openManageDialog(item)"
          >
            จัดการไฟล์แนบ
          </v-btn>
        </template>
      </v-data-table>
    </v-sheet>

    <v-dialog 
      v-model="manageDialog" 
      :max-width="mobile ? '100%' : '900'" 
      :fullscreen="mobile"
      persistent
      transition="dialog-bottom-transition"
    >
      <v-card>
        <v-toolbar color="primary" density="comfortable">
          <v-btn v-if="mobile" icon="mdi-close" @click="closeManageDialog"></v-btn>
          <v-toolbar-title class="text-subtitle-1">จัดการไฟล์หลักฐาน</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn v-if="!mobile" icon="mdi-close" variant="text" @click="closeManageDialog"></v-btn>
        </v-toolbar>

        <v-card-text class="bg-grey-lighten-5 pa-2 pa-sm-4">
          <v-card variant="outlined" class="pa-4 mb-4 border-dashed text-center bg-white">
            <v-icon size="48" color="success" icon="mdi-cloud-upload-outline" class="mb-2"></v-icon>
            <div class="text-body-1 font-weight-bold">เพิ่มไฟล์หลักฐานใหม่</div>
            <div class="text-caption text-grey mb-4">รองรับ JPG, PNG, PDF, ZIP</div>
            
            <v-btn 
              color="success" 
              size="large"
              block
              elevation="2"
              :loading="uploading"
              @click="triggerUpload"
            >
              <v-icon start icon="mdi-plus"></v-icon>
              เลือกไฟล์เพื่ออัปโหลด
            </v-btn>
          </v-card>

          <v-divider class="mb-4"></v-divider>

          <div class="d-flex align-center mb-4 px-2">
             <v-icon icon="mdi-folder-multiple" class="mr-2" color="primary"></v-icon>
             <h3 class="text-subtitle-1 font-weight-bold">ไฟล์ปัจจุบัน ({{ evidenceList.length }})</h3>
          </div>
          
          <div v-if="loadingFiles" class="text-center py-10">
            <v-progress-circular indeterminate color="primary"></v-progress-circular>
          </div>

          <v-row v-else dense>
            <v-col v-for="file in evidenceList" :key="file.id" cols="12" sm="6" md="4">
              <v-card border flat class="file-card">
                <v-img 
                  v-if="isImage(file.file_name)"
                  :src="file.url" 
                  height="120" 
                  cover 
                  class="bg-grey-lighten-2"
                ></v-img>
                <div v-else class="d-flex flex-column align-center justify-center bg-white border-b" style="height: 120px;">
                    <v-icon size="48" :color="getFileColor(file.file_name)" :icon="getFileIcon(file.file_name)"></v-icon>
                </div>

                <v-card-item class="pa-2">
                  <div class="text-caption text-truncate font-weight-bold">{{ file.file_name }}</div>
                  <div class="text-grey" style="font-size: 10px;">{{ formatDate(file.created_at) }}</div>
                </v-card-item>

                <v-divider></v-divider>
                
                <v-card-actions class="pa-1">
                  <v-btn 
                    variant="text" 
                    color="primary" 
                    density="comfortable"
                    icon="mdi-eye"
                    :href="file.url" 
                    target="_blank"
                  ></v-btn>
                  <v-spacer></v-spacer>
                  <v-btn 
                    variant="text" 
                    color="error" 
                    density="comfortable"
                    icon="mdi-delete"
                    :loading="deletingId === file.id"
                    @click="deleteFile(file.id)"
                  ></v-btn>
                </v-card-actions>
              </v-card>
            </v-col>
          </v-row>
          
          <div v-if="mobile" style="height: 60px;"></div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <input 
      type="file" 
      ref="fileInputRef" 
      style="display: none" 
      accept="image/*, application/pdf, .zip, .rar, application/zip"
      @change="onFileSelected"
    />
  </v-container>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

const { mobile } = useDisplay()
const router = useRouter()
const users = ref([])
const loading = ref(false)

const manageDialog = ref(false)
const evidenceList = ref([])
const loadingFiles = ref(false)
const uploading = ref(false)
const deletingId = ref(null) 
const targetUserId = ref(null)
const fileInputRef = ref(null) 

const headers = [
  { title: 'ID', key: 'id', align: 'start' },
  { title: 'Name', key: 'name_th' },
  { title: 'Role', key: 'role' },
  { title: 'Department', key: 'department_id' },
  { title: 'จัดการหลักฐาน', key: 'manage_action', align: 'center', sortable: false }, 
]

// ----------------- Helpers -----------------
const isImage = (f) => /\.(jpg|jpeg|png|gif|webp)$/i.test(f)
const getFileIcon = (f) => /\.pdf$/i.test(f) ? 'mdi-file-pdf-box' : (/\.(zip|rar)$/i.test(f) ? 'mdi-folder-zip' : 'mdi-file-document-outline')
const getFileColor = (f) => /\.pdf$/i.test(f) ? 'red' : (/\.(zip|rar)$/i.test(f) ? 'orange' : 'grey')
const formatDate = (d) => d ? new Date(d).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) : '-'

// ----------------- Actions -----------------
const closeManageDialog = () => manageDialog.value = false

async function openManageDialog(item) {
  targetUserId.value = item.id
  manageDialog.value = true
  await fetchEvidenceList()
}

async function fetchEvidenceList() {
  loadingFiles.value = true
  try {
    const res = await axios.get(`http://localhost:7000/api/upload/evidence/${targetUserId.value}`)
    evidenceList.value = res.data.data || []
  } catch (e) { console.error(e) } finally { loadingFiles.value = false }
}

const triggerUpload = () => fileInputRef.value.click()

async function onFileSelected(event) {
  const file = event.target.files[0]
  if (!file) return
  uploading.value = true
  const formData = new FormData()
  formData.append('image', file)
  try {
    await axios.post(`http://localhost:7000/api/upload/evidence/${targetUserId.value}`, formData)
    await fetchEvidenceList()
  } catch (e) { alert("❌ อัปโหลดไม่สำเร็จ") } 
  finally { uploading.value = false; event.target.value = null }
}

async function deleteFile(id) {
  if(!confirm("ลบไฟล์นี้ใช่หรือไม่?")) return
  deletingId.value = id
  try {
    await axios.delete(`http://localhost:7000/api/upload/evidence/${id}`)
    await fetchEvidenceList()
  } finally { deletingId.value = null }
}

async function fetchData(myId) {
  loading.value = true
  try {
    const response = await axios.get("http://localhost:7000/api/alluser/allusers")
    const myData = (response.data.list || []).find(u => u.id === myId)
    if (myData) users.value = [myData]
  } finally { loading.value = false }
}

const confirmLogout = () => { if(confirm('ออกจากระบบ?')) { localStorage.clear(); router.push('/login') } }

onMounted(() => {
  const user = JSON.parse(localStorage.getItem('user_data') || '{}')
  if (!user.id || (user.role !== 'evaluatee' && user.role !== 'admin')) {
    router.push('/login'); return
  }
  fetchData(user.id)
})
</script>

<style scoped>
.border-dashed {
  border: 2px dashed #ccc !important;
}
.file-card {
  transition: transform 0.2s;
}
.file-card:active {
  transform: scale(0.98);
}
</style>