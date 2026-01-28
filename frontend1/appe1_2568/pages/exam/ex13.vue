<template>
 <div>
    <h1>Exam 13</h1>
    <p>{{ message }}</p>
    
    <li v-for="item in student" v-bind:key="item.id">
        {{ item.id }} - {{ item.code }} - {{ item.name_th }} - {{ item.created_at }}
    </li>
 </div>   
</template>
<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
const message = ref("Hello Vue 3");
const name= ref("");
const student = ref([]);// เก็บข้อมูลนักศึกษา
console.log(student);
onMounted(async () => {
  const { data } = await axios.get(
    "http://localhost:7000/api/users/list_all" // ดึงข้อมูลนักศึกษาทั้งหมด
  );
  student.value = data.list; // เก็บข้อมูลนักศึกษาในตัวแปร student
});
</script>