<!-- 
Attribute Bindings
คือการนำตัวแปรจากฝั่ง javascript (ไม่ว่าจำเป็น Reactive หรือไม่ Reactive) ส่งค่าเข้าไปใน attribute 
เพื่อใช้ผ่านตัวแปรแทนถ้าเป็นท่า javascript ทั่วไป เราจะใช้ 
ถ้าเป็นท่า Vue
ใช้ท่า v-bind:<attribute> หรือเขียนสั้นๆเป็น :<attribute> เพื่อทำการส่ง data เข้า attribute ไป
-->
<template>
  <div>
    <a :href="currentLink" target="_blank"
      >click to  {{ currentLink }}</a
    >
  </div>
  <div>
    <button @click="changeLink()">ckick changelink</button>
  </div>
</template>
<script setup>
import { ref } from "vue";
const currentLink = ref("https://www.google.com");
function changeLink() {
  currentLink.value = "https://www.youtube.com";
}
</script>