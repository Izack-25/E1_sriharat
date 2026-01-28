<template>
  <v-sheet border rounded>
    <v-data-table
      :headers="headers"
      :hide-default-footer="books.length < 11"
      :items="books"
    >
      <template #top>
        <v-toolbar flat>
          <v-toolbar-title>
            <v-icon color="medium-emphasis" icon="mdi-book-multiple" size="x-small" start />
            รายชื่อสมาชิก
          </v-toolbar-title>

          <v-btn
            class="me-2"
            prepend-icon="mdi-plus"
            rounded="lg"
            text="เพิ่มสมาชิก"
            border
            @click="add"
          />
        </v-toolbar>
      </template>

      <!-- คอลัมน์รูปภาพ -->
      <template #item.pic="{ value }">
        <v-img
          v-if="value"
          :src="`http://localhost:7000/uploads/${value}`"
          max-width="60"
          max-height="60"
          cover
          class="rounded"
        />
        <v-chip v-else size="small" variant="tonal">ไม่มีรูป</v-chip>
      </template>

      <!-- ปุ่มแก้ไข/ลบ -->
      <template #item.actions="{ item }">
        <div class="d-flex ga-2 justify-end">
          <v-btn
            icon
            variant="text"
            density="comfortable"
            @click.stop="edit(rowFromSlot(item).id)"
            :title="'แก้ไข'"
          >
            <v-icon icon="mdi-pencil" />
          </v-btn>

          <v-btn
            icon
            variant="text"
            density="comfortable"
            @click.stop="removeItem(rowFromSlot(item).id)"
            :title="'ลบ'"
          >
            <v-icon icon="mdi-delete" />
          </v-btn>
        </div>
      </template>

      <template #no-data>
        <v-btn
          prepend-icon="mdi-backup-restore"
          rounded="lg"
          text="Reset data"
          variant="text"
          border
          @click="reset"
        />
      </template>
    </v-data-table>
  </v-sheet>

  <!-- Dialog เพิ่ม/แก้ไข -->
  <v-dialog v-model="dialog" max-width="600">
    <v-card :subtitle="`${isEditing ? 'แก้ไข' : 'เพิ่ม'} สมาชิก`" :title="`${isEditing ? 'แก้ไข' : 'เพิ่ม'} สมาชิก`">
      <template #text>
        <v-row>
          <v-col cols="12">
            <v-text-field v-model="formModel.id" label="ID" readonly />
          </v-col>

          <v-col cols="12" md="6">
            <v-text-field v-model="formModel.email" label="EMAIL" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="formModel.password" label="PASSWORD" />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field v-model="formModel.status" label="STATUS" />
          </v-col>

          <!-- รูปเดิม -->
          <v-col cols="12" md="6">
            <div class="mb-2">
              <strong>รูปภาพเดิม:</strong><br />
              <v-img
                v-if="formModel.pic"
                :src="`http://localhost:7000/uploads/${formModel.pic}`"
                max-width="120"
                max-height="120"
                cover
                class="rounded"
              />
              <div v-else class="text-medium-emphasis text-caption">— ไม่มีรูปเดิม —</div>
            </div>
          </v-col>

          <!-- อัปโหลดรูปใหม่ + พรีวิว -->
          <v-col cols="12" md="6">
            <v-file-input
              label="เลือกรูปภาพใหม่"
              accept="image/*"
              prepend-icon="mdi-image-edit"
              show-size
              counter
              :multiple="false"
              @update:modelValue="onFileSelected"
              clearable
            />
            <div v-if="previewUrl" class="mt-2">
              <strong>พรีวิวรูปใหม่:</strong><br />
              <v-img
                :src="previewUrl"
                max-width="120"
                max-height="120"
                cover
                class="rounded"
              />
            </div>
          </v-col>
        </v-row>
      </template>

      <v-divider />

      <v-card-actions class="bg-surface-light">
        <v-btn text="Cancel" variant="plain" @click="dialog = false" />
        <v-spacer />
        <v-btn text="Save" @click="save" />
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import axios from 'axios'
import { onMounted, ref, shallowRef, computed } from 'vue'

/* ---------- State ---------- */
function createNewRecord () {
  return { id: '', email: '', password: '', status: '', pic: '' }
}
const books = ref([])
const formModel = ref(createNewRecord())
const dialog = shallowRef(false)
const isEditing = computed(() => !!formModel.value.id)

/* อัปโหลดรูป */
const selectedFile = ref(null)   // File | null
const previewUrl  = ref('')

/* ---------- Helpers ---------- */
// รองรับทั้ง item.id และ item.raw.id ตาม slot payload ของ v-data-table
function rowFromSlot (it) {
  return (it && it.raw) ? it.raw : it
}
function onFileSelected (files) {
  const f = Array.isArray(files) ? files[0] : files
  selectedFile.value = f || null
  previewUrl.value = f ? URL.createObjectURL(f) : ''
}

/* ---------- Table ---------- */
const headers = [
  { title: 'ID', key: 'id', align: 'start' },
  { title: 'EMAIL', key: 'email' },
  { title: 'PASSWORD', key: 'password' },
  { title: 'STATUS', key: 'status', align: 'end' },
  { title: 'PICTURE', key: 'pic', align: 'end' },
  { title: 'Actions', key: 'actions', align: 'end', sortable: false }
]

/* ---------- Lifecycle ---------- */
onMounted(async () => {
  reset()
  try {
    const { data } = await axios.get('http://localhost:7000/list')
    books.value = data.rows || []
  } catch (e) {
    console.error('❌ Failed to load list:', e)
  }
})

/* ---------- Actions ---------- */
function add () {
  formModel.value = createNewRecord()
  selectedFile.value = null
  previewUrl.value = ''
  dialog.value = true
}

function edit (id) {
  console.log('edit id =', id)
  const found = books.value.find(b => String(b.id) === String(id))
  if (!found) {
    console.warn('ไม่พบข้อมูล id:', id)
    return
  }
  formModel.value = { ...found }
  selectedFile.value = null
  previewUrl.value = ''
  dialog.value = true
}

async function removeItem (id) {
  console.log('remove id =', id)
  if (!confirm('คุณต้องการลบข้อมูลนี้ใช่หรือไม่?')) return
  try {
    await axios.delete(`http://localhost:7000/delete-user/${id}`)
    const idx = books.value.findIndex(b => String(b.id) === String(id))
    if (idx !== -1) books.value.splice(idx, 1)
  } catch (e) {
    console.error('❌ Error removing:', e)
    alert('ลบไม่สำเร็จ')
  }
}

async function save () {
  try {
    const fd = new FormData()
    fd.append('email', formModel.value.email)
    fd.append('password', formModel.value.password)
    fd.append('status', formModel.value.status)
    fd.append('currentPic', formModel.value.pic || '')
    if (selectedFile.value) fd.append('pic', selectedFile.value)

    if (isEditing.value) {
      const url = `http://localhost:7000/edit-user/${formModel.value.id}`
      const { data } = await axios.put(url, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const idx = books.value.findIndex(b => b.id === formModel.value.id)
      const updated = data?.row ?? { ...formModel.value }
      if (idx !== -1) books.value[idx] = updated
      formModel.value = { ...updated }
    } else {
      const { data } = await axios.post('http://localhost:7000/add-user', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      const created = data?.row ?? { ...formModel.value, id: data?.id }
      books.value.push(created)
      formModel.value = { ...created }
    }

    dialog.value = false
    selectedFile.value = null
    previewUrl.value = ''
  } catch (err) {
    console.error('❌ Save failed:', err)
    alert('บันทึกไม่สำเร็จ')
  }
}

function reset () {
  dialog.value = false
  formModel.value = createNewRecord()
  books.value = [
    { id: 1, email: 'a@example.com', password: '***', status: 'no', pic: '' },
    { id: 2, email: 'b@example.com', password: '***', status: 'no', pic: '' }
  ]
}
</script>
