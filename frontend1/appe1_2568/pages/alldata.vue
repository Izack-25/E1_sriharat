<template>
  <v-container>
    <v-row class="mb-4">
      <v-col cols="12" sm="6" md="4">
        <v-select 
          v-model="selectedRole" 
          :items="roleOptions" 
          label="กรองตามประเภทผู้ใช้" 
          clearable
          prepend-inner-icon="mdi-filter" 
          variant="outlined" 
          density="compact" 
          hide-details
          @update:model-value="fetchData"
        ></v-select>
      </v-col>
    </v-row>

    <v-sheet border rounded>
      <v-data-table 
        :headers="headers" 
        :items="users" 
        :loading="loading"
        hover
        class="responsive-table"
      >
        <template v-slot:top>
          <v-toolbar flat class="px-2">
            <v-toolbar-title class="text-subtitle-1 text-sm-h6">จัดการผู้ใช้งาน</v-toolbar-title>
            <v-spacer></v-spacer>

            <v-btn 
              color="purple" 
              :icon="mobile" 
              :variant="mobile ? 'text' : 'flat'" 
              class="mr-1" 
              @click="openAssignDialog"
            >
              <v-icon>mdi-account-switch</v-icon>
              <span v-if="!mobile" class="ml-2">จับคู่ประเมิน</span>
            </v-btn>
             &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; 
            <v-btn 
              color="primary" 
              :icon="mobile" 
              :variant="mobile ? 'text' : 'flat'" 
              class="mr-1" 
              @click="add"
            >
              <v-icon>mdi-plus</v-icon>
              <span v-if="!mobile" class="ml-2">เพิ่มผู้ใช้</span>
            </v-btn>
            &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;
            <v-btn 
              color="error" 
              icon="mdi-logout" 
              variant="text" 
              @click="confirmLogout"
            ></v-btn>
          </v-toolbar>
        </template>

        <template v-slot:item.role="{ value }">
          <v-chip :color="getRoleColor(value)" size="x-small" label class="text-uppercase">
            {{ value }}
          </v-chip>
        </template>

        <template v-slot:item.actions="{ item }">
          <div class="d-flex ga-1 justify-end">
            <v-btn
              v-if="item.role === 'evaluatee'"
              icon="mdi-file-eye"
              variant="text"
              color="green"
              size="small"
              @click="openEvidenceDialog(item)"
            ></v-btn>

            <v-btn
              icon="mdi-pencil"
              variant="text"
              color="blue"
              size="small"
              @click="edit(item)"
            ></v-btn>
            
            <v-btn
              icon="mdi-delete"
              variant="text"
              color="red"
              size="small"
              @click="remove(item.id)"
            ></v-btn>
          </div>
        </template>
      </v-data-table>
    </v-sheet>

    <v-dialog v-model="dialog" :max-width="mobile ? '100%' : '500'" :fullscreen="mobile">
      <v-card>
        <v-toolbar color="primary" density="compact">
          <v-toolbar-title>{{ isEditing ? 'แก้ไขข้อมูล' : 'เพิ่มผู้ใช้ใหม่' }}</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon="mdi-close" @click="dialog = false"></v-btn>
        </v-toolbar>
        <v-card-text>
          <v-row dense>
            <v-col cols="12" v-if="isEditing">
              <v-text-field v-model="formModel.id" label="ID" readonly variant="filled" density="compact"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="formModel.email" label="Email" variant="outlined" density="compact"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="formModel.password" label="Password" type="password" variant="outlined" density="compact"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="formModel.name_th" label="Name" variant="outlined" density="compact"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-select v-model="formModel.role" label="Role" :items="roleOptions" variant="outlined" density="compact"></v-select>
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="formModel.department_id" label="Department" variant="outlined" density="compact"></v-text-field>
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field v-model="formModel.org_group_id" label="Group" variant="outlined" density="compact"></v-text-field>
            </v-col>
          </v-row>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" variant="text" @click="dialog = false">ยกเลิก</v-btn>
          <v-btn color="blue" variant="flat" @click="save">บันทึก</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="evidenceDialog" :max-width="mobile ? '100%' : '800'" :fullscreen="mobile">
      <v-card>
        <v-toolbar color="green" density="compact">
          <v-toolbar-title class="text-subtitle-1">ไฟล์แนบ: {{ selectedEvidenceUser?.name_th }}</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon="mdi-close" @click="evidenceDialog = false"></v-btn>
        </v-toolbar>

        <v-card-text class="bg-grey-lighten-4 pa-2">
          <div v-if="loadingEvidence" class="d-flex justify-center align-center py-10">
            <v-progress-circular indeterminate color="green"></v-progress-circular>
          </div>
          <div v-else-if="evidenceList.length === 0" class="d-flex flex-column align-center justify-center py-10 text-grey">
            <v-icon size="60" icon="mdi-file-hidden"></v-icon>
            <p>ไม่พบไฟล์แนบ</p>
          </div>
          <v-row v-else dense>
            <v-col v-for="file in evidenceList" :key="file.id" cols="12" sm="6" md="4">
              <v-card border flat>
                <v-img :src="file.url" height="120" cover class="bg-grey-lighten-2">
                   <template v-slot:placeholder>
                    <div class="d-flex align-center justify-center fill-height">
                       <v-icon icon="mdi-file-document-outline" size="40" color="grey"></v-icon>
                    </div>
                  </template>
                </v-img>
                <v-card-item class="pa-2">
                  <div class="text-caption text-truncate font-weight-bold">{{ file.file_name }}</div>
                </v-card-item>
                <v-card-actions class="pa-2 pt-0">
                  <v-btn block variant="tonal" size="x-small" color="green" :href="file.url" target="_blank">
                    เปิดดูไฟล์
                  </v-btn>
                </v-card-actions>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="assignDialog" :max-width="mobile ? '100%' : '600'" :fullscreen="mobile">
      <v-card>
        <v-toolbar color="purple" density="compact">
          <v-toolbar-title>จับคู่ผู้ประเมิน</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon="mdi-close" @click="assignDialog = false"></v-btn>
        </v-toolbar>
        <v-card-text>
          <v-select
            v-model="selectedEvaluatorId"
            :items="evaluatorList"
            item-title="name_th"
            item-value="id"
            label="เลือกผู้ประเมิน"
            variant="outlined"
            density="compact"
            prepend-inner-icon="mdi-account-tie"
          ></v-select>

          <v-divider class="my-2"></v-divider>
          <p class="text-caption font-weight-bold mb-1">เลือกผู้รับการประเมิน</p>
          
          <v-sheet border rounded class="overflow-y-auto" :max-height="mobile ? 'calc(100vh - 250px)' : '300'">
             <v-list density="compact">
                <v-list-item v-for="user in evaluateeList" :key="user.id" :value="user.id" class="px-2">
                  <template v-slot:prepend>
                    <v-checkbox-btn v-model="selectedEvaluateeIds" :value="user.id" color="purple"></v-checkbox-btn>
                  </template>
                  <v-list-item-title class="text-body-2">{{ user.name_th }}</v-list-item-title>
                  <v-list-item-subtitle class="text-caption">แผนก: {{ user.department_id }}</v-list-item-subtitle>
                </v-list-item>
             </v-list>
          </v-sheet>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="grey" variant="text" @click="assignDialog = false">ยกเลิก</v-btn>
          <v-btn color="purple" variant="flat" @click="saveAssignment">บันทึกการจับคู่</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </v-container>
</template>

<script setup>
import { onMounted, ref, computed, watch } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify' // นำเข้า useDisplay

const router = useRouter()
const { mobile } = useDisplay() // ใช้งานตัวแปร mobile (true ถ้าหน้าจอเล็ก)

// ----------------- Data State -----------------
const users = ref([])
const selectedRole = ref(null)
const loading = ref(false)
const roleOptions = ['admin', 'evaluator', 'evaluatee']

const dialog = ref(false)
const defaultForm = { id: null, email: '', name_th: '', role: '', department_id: '', org_group_id: '', password: '' }
const formModel = ref({ ...defaultForm })
const isEditing = computed(() => !!formModel.value.id)

const evidenceDialog = ref(false)
const evidenceList = ref([])
const loadingEvidence = ref(false)
const selectedEvidenceUser = ref(null)

const assignDialog = ref(false)
const evaluatorList = ref([])
const evaluateeList = ref([])
const selectedEvaluatorId = ref(null)
const selectedEvaluateeIds = ref([]) 

// ----------------- Column Headers -----------------
// ปรับ Headers: ซ่อนบางฟิลด์ในมือถือถ้าจำเป็น
const headers = computed(() => {
  const baseHeaders = [
    { title: 'Name', key: 'name_th' },
    { title: 'Role', key: 'role' },
  ]
  
  if (!mobile.value) {
    baseHeaders.unshift({ title: 'ID', key: 'id', align: 'start' })
    baseHeaders.splice(2, 0, { title: 'Email', key: 'email' })
    baseHeaders.push({ title: 'Dept', key: 'department_id' })
  }

  baseHeaders.push({ title: '', key: 'actions', align: 'end', sortable: false })
  return baseHeaders
})

// ----------------- Logic (เดิม) -----------------
async function fetchData() {
  loading.value = true;
  try {
    let url = "http://localhost:7000/api/alluser/allusers";
    if (selectedRole?.value) { url += `?role=${selectedRole.value}`; }
    const response = await axios.get(url);
    users.value = response.data.list || []; 
  } catch (error) { console.error(error); } finally { loading.value = false; }
}

function add() { formModel.value = { ...defaultForm }; dialog.value = true; }
function edit(item) { formModel.value = { ...item, password: '' }; dialog.value = true; }

async function save() {
  try {
    if (isEditing.value) {
      await axios.put(`http://localhost:7000/api/alluser/${formModel.value.id}`, formModel.value)
    } else {
      await axios.post('http://localhost:7000/api/alluser/createallUser', formModel.value)
    }
    dialog.value = false; fetchData();
  } catch (error) { alert("บันทึกไม่สำเร็จ: " + error.message) }
}

async function remove(id) {
  if (!confirm('ยืนยันการลบ?')) return
  try { await axios.delete(`http://localhost:7000/api/alluser/${id}`); fetchData(); } 
  catch (error) { alert("ลบไม่สำเร็จ") }
}

async function openEvidenceDialog(user) {
  selectedEvidenceUser.value = user;
  evidenceDialog.value = true;
  evidenceList.value = [];
  loadingEvidence.value = true;
  try {
    const res = await axios.get(`http://localhost:7000/api/upload/evidence/${user.id}`);
    evidenceList.value = res.data.data || [];
  } catch (error) { alert("ไม่สามารถดึงข้อมูลไฟล์ได้"); } finally { loadingEvidence.value = false; }
}

async function openAssignDialog() {
  assignDialog.value = true;
  try {
    const res = await axios.get("http://localhost:7000/api/alluser/allusers"); 
    const all = res.data.list || [];
    evaluatorList.value = all.filter(u => u.role === 'evaluator');
    evaluateeList.value = all.filter(u => u.role === 'evaluatee');
    selectedEvaluatorId.value = null;
    selectedEvaluateeIds.value = [];
  } catch (error) { console.error(error); }
}

async function saveAssignment() {
  if (!selectedEvaluatorId.value) { alert("กรุณาเลือกผู้ประเมิน"); return; }
  try {
    await axios.post("http://localhost:7000/api/assignment/assign", {
      evaluator_id: selectedEvaluatorId.value,
      evaluatee_ids: selectedEvaluateeIds.value
    });
    alert("บันทึกการจับคู่สำเร็จ!");
    assignDialog.value = false;
  } catch (error) { alert("เกิดข้อผิดพลาดในการบันทึก"); }
}

function getRoleColor(role) {
  if (role === 'admin') return 'red'
  if (role === 'evaluator') return 'orange'
  if (role === 'evaluatee') return 'green'
  return 'grey'
}

function confirmLogout() {
  if(confirm('ต้องการออกจากระบบใช่หรือไม่?')) {
    localStorage.removeItem('token');
    localStorage.removeItem('user_data');
    router.push('/login');
  }
}

onMounted(() => {
  const userDataStr = localStorage.getItem('user_data');
  if (!userDataStr) { router.push('/login'); return; }
  const user = JSON.parse(userDataStr);
  if (user.role !== 'admin') { router.push('/login'); return; }
  fetchData();
})

watch(selectedEvaluatorId, async (newId) => {
  if (!newId) { selectedEvaluateeIds.value = []; return; }
  try {
    const res = await axios.get(`http://localhost:7000/api/assignment/my-evaluatees/${newId}`);
    const existingList = res.data.list || [];
    selectedEvaluateeIds.value = existingList.map(user => user.id);
  } catch (error) { console.error("Error fetching assignments:", error); }
});
</script>

<style scoped>
/* ทำให้ Table ในมือถือสามารถ Scroll แนวนอนได้ดีขึ้น */
.responsive-table :deep(table) {
  min-width: 400px;
}

/* ปรับระยะขอบของ Container ในมือถือ */
@media (max-width: 600px) {
  .v-container {
    padding: 8px;
  }
}
</style>