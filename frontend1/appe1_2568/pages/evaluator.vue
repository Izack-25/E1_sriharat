<template>
  <v-container>
    <v-sheet border rounded class="pa-4 mb-4">
      <div class="d-flex align-center justify-space-between">
        <div>
          <h3 class="text-h6 text-sm-h5 font-weight-bold">
            <v-icon start icon="mdi-account-check" color="primary"></v-icon>
            {{ mobile ? 'การประเมิน' : 'รายชื่อผู้รับการประเมิน (Evaluator)' }}
          </h3>
          <p class="text-caption text-grey" v-if="!mobile">จัดการและบันทึกผลการประเมินรายบุคคล</p>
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

    <v-sheet border rounded>
      <v-data-table 
        :headers="responsiveHeaders" 
        :items="users" 
        :loading="loading"
        hover
      >
        <template v-slot:item.role="{ value }">
          <v-chip color="green" size="x-small" label class="text-uppercase">{{ value }}</v-chip>
        </template>

        <template v-slot:item.actions="{ item }">
          <v-btn 
            color="info" 
            :size="mobile ? 'x-small' : 'small'" 
            :icon="mobile"
            prepend-icon="mdi-eye"
            variant="tonal"
            @click="openEvidenceDialog(item)"
          >
            <v-icon v-if="mobile">mdi-file-eye</v-icon>
            <span v-else class="ml-1">ประเมิน</span>
          </v-btn>
        </template>
      </v-data-table>
    </v-sheet>

    <v-dialog 
      v-model="dialog" 
      :max-width="mobile ? '100%' : '850'" 
      :fullscreen="mobile"
      persistent
    >
      <v-card>
        <v-toolbar color="primary" density="comfortable">
          <v-toolbar-title class="text-subtitle-1">
            {{ mobile ? 'ประเมินงาน' : 'ประเมินงานของ: ' + selectedUser?.name_th }}
          </v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon="mdi-close" variant="text" @click="dialog = false"></v-btn>
        </v-toolbar>

        <v-card-text class="bg-grey-lighten-5 pa-2 pa-sm-4">
          
          <div class="mb-4">
            <div class="d-flex align-center mb-2">
              <v-icon icon="mdi-folder-open" class="mr-2" color="primary"></v-icon>
              <h4 class="text-subtitle-2 font-weight-bold">ไฟล์หลักฐานที่แนบมา</h4>
            </div>
            
            <div v-if="loadingEvidence" class="d-flex justify-center py-6">
              <v-progress-circular indeterminate color="primary"></v-progress-circular>
            </div>

            <div v-else-if="evidenceList.length === 0" class="text-center py-6 bg-white rounded border">
              <v-icon size="40" color="grey-lighten-1" icon="mdi-file-hidden"></v-icon>
              <p class="text-caption text-grey mt-1">ยังไม่มีการแนบไฟล์หลักฐาน</p>
            </div>

            <v-row v-else dense>
              <v-col v-for="file in evidenceList" :key="file.id" cols="12" sm="6" md="4">
                <v-card border flat class="bg-white">
                  <v-img :src="file.url" height="100" cover class="bg-grey-lighten-2">
                    <template v-slot:placeholder>
                      <div class="d-flex align-center justify-center fill-height">
                         <v-icon icon="mdi-file-document" color="grey"></v-icon>
                      </div>
                    </template>
                  </v-img>
                  <v-card-actions class="pa-1">
                    <div class="text-caption text-truncate flex-grow-1 ml-1">{{ file.file_name }}</div>
                    <v-btn icon="mdi-open-in-new" size="x-small" :href="file.url" target="_blank"></v-btn>
                  </v-card-actions>
                </v-card>
              </v-col>
            </v-row>
          </div>

          <v-divider class="my-4"></v-divider>

          <v-card variant="flat" class="pa-4 rounded border bg-white">
            <h4 class="text-subtitle-1 mb-3 font-weight-bold text-primary d-flex align-center">
              <v-icon start icon="mdi-star-outline" size="small"></v-icon>
              บันทึกผลการประเมิน
            </h4>
            <v-form @submit.prevent="submitScore">
              <v-row dense>
                <v-col cols="12" sm="4">
                  <v-text-field 
                    v-model="scoreData.score" 
                    label="คะแนน (0-100)" 
                    type="number" 
                    variant="outlined"
                    density="comfortable"
                    color="primary"
                    prepend-inner-icon="mdi-numeric"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="8">
                  <v-textarea 
                    v-model="scoreData.notes" 
                    label="ความคิดเห็น / ข้อเสนอแนะ" 
                    variant="outlined"
                    density="comfortable"
                    rows="2"
                    auto-grow
                    color="primary"
                    prepend-inner-icon="mdi-comment-text-outline"
                  ></v-textarea>
                </v-col>
              </v-row>
            </v-form>
          </v-card>

        </v-card-text>

        <v-card-actions class="pa-4 bg-white border-t">
          <v-spacer v-if="!mobile"></v-spacer>
          <v-btn 
            :block="mobile" 
            color="success" 
            variant="flat" 
            size="large"
            prepend-icon="mdi-content-save" 
            :loading="submitting"
            @click="submitScore"
          >
            บันทึกการประเมิน
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </v-container>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router';
import { useDisplay } from 'vuetify'

const { mobile } = useDisplay()
const router = useRouter();
const users = ref([])
const loading = ref(false)

const dialog = ref(false)
const selectedUser = ref(null)
const evidenceList = ref([])
const loadingEvidence = ref(false)

const scoreData = ref({ score: '', notes: '' })
const submitting = ref(false)

// ปรับ Headers แบบ Responsive: ซ่อน ID และกลุ่มบนมือถือ
const responsiveHeaders = computed(() => {
  const base = [
    { title: 'ชื่อ-นามสกุล', key: 'name_th' },
    { title: 'แผนก', key: 'department_id' },
  ]
  if (!mobile.value) {
    base.unshift({ title: 'ID', key: 'id', align: 'start', width: '80px' })
    base.splice(3, 0, { title: 'กลุ่ม', key: 'org_group_id' })
  }
  base.push({ title: 'จัดการ', key: 'actions', align: 'end', sortable: false })
  return base
})

async function openEvidenceDialog(user) {
  selectedUser.value = user;
  dialog.value = true;
  evidenceList.value = [];
  scoreData.value = { score: '', notes: '' }; 
  loadingEvidence.value = true;

  try {
    const res = await axios.get(`http://localhost:7000/api/upload/evidence/${user.id}`);
    evidenceList.value = res.data.data || [];
  } catch (error) {
    alert("ไม่สามารถดึงข้อมูลไฟล์ได้");
  } finally {
    loadingEvidence.value = false;
  }
}

async function submitScore() {
    if(!scoreData.value.score) {
        alert("กรุณากรอกคะแนน");
        return;
    }
    submitting.value = true;
    try {
        const userDataStr = localStorage.getItem('user_data');
        const evaluator = JSON.parse(userDataStr);

        const payload = {
            evaluatee_id: selectedUser.value.id,
            evaluator_id: evaluator.id,
            indicator_id: 1, 
            score: scoreData.value.score,
            notes: scoreData.value.notes
        };

        await axios.post('http://localhost:7000/api/evaluation/save-score', payload);
        alert("✅ บันทึกผลการประเมินเรียบร้อยแล้ว");
        dialog.value = false;
    } catch (error) {
        alert("❌ บันทึกไม่สำเร็จ: " + (error.response?.data?.message || error.message));
    } finally {
        submitting.value = false;
    }
}

async function fetchData() {
  loading.value = true;
  try {
    const userDataStr = localStorage.getItem('user_data');
    const myself = JSON.parse(userDataStr);
    const response = await axios.get(`http://localhost:7000/api/assignment/my-evaluatees/${myself.id}`);
    users.value = response.data.list || [];
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}

function confirmLogout() {
  if(confirm('ต้องการออกจากระบบ?')) {
    localStorage.clear();
    router.push('/login');
  }
}

onMounted(() => {
  const userDataStr = localStorage.getItem('user_data');
  if (!userDataStr) { router.push('/login'); return; }
  const user = JSON.parse(userDataStr);
  if (user.role !== 'evaluator' && user.role !== 'admin') {
    router.push('/login'); return;
  }
  fetchData();
})
</script>

<style scoped>
/* ปรับสไตล์ Card ไฟล์แนบให้กดง่ายขึ้นในมือถือ */
.v-card-actions .v-btn {
  opacity: 0.8;
}
</style>