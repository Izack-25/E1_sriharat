<template>
  <div>
    <h2>ค้นหา Users ตาม Role</h2>

    <!-- dropdown เลือก role -->
    <select v-model="selectedRole">
      <option value="">-- เลือก ROLE --</option>
      <option
        v-for="item in categories"
        :key="item.role"
        :value="item.role"
      >
        {{ item.role }}
      </option>
    </select>

    <button @click="showData">Load Data</button>

    <!-- ตาราง -->
    <table v-if="result.length">
      <tr>
        <th>id</th>
        <th>email</th>
        <th>name_th</th>
        <th>role</th>
      </tr>

      <tr v-for="item in result" :key="item.id">
        <td>{{ item.id }}</td>
        <td>{{ item.email }}</td>
        <td>{{ item.name_th }}</td>
        <td>{{ item.role }}</td>
      </tr>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const categories = ref([]);       // รายการ role ทั้งหมด
const selectedRole = ref("");     // role ที่เลือก
const result = ref([]);           // ผลลัพธ์ users ใน role นั้น

// โหลดข้อมูลทั้งหมดเพื่อดึง role ทั้งหมดมาแสดง
onMounted(async () => {
  const { data } = await axios.get(
    "http://localhost:7000/api/users/all_users"
    
  );

  // แปลงให้เป็น object เพื่อ v-for ใช้ง่าย
  categories.value = data.list;
});

// กดปุ่มโหลด
const showData = async () => {
  if (!selectedRole.value) {
    alert("กรุณาเลือก role ก่อน");
    return;
  }

  const { data } = await axios.get(
    "http://localhost:7000/api/users/all_users?role=" + selectedRole.value
  );

  result.value = data.list; // ได้ array ทั้งหมด
};
</script>