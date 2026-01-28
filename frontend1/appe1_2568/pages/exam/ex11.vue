<template>
 <div>
    <h1>Exam 08</h1>
    <p>{{ message }}</p>
    <h1>name1= {{ name1 }}</h1>
    <h1>name2= {{ name2 }}</h1>
    <h1>name3= {{ name3 }}</h1>
 </div>   
</template>

<script setup>
import { ref, onMounted } from "vue";

const message = ref("Hello Vue 3");
const name1= ref("");
const name2= ref("");
const name3= ref("");
const student =[
  { id: 1, name: "Alice", age: 22, major: "Mathematics" },
  { id: 2, name: "Bob", age: 21, major: "Physics" },
  { id: 3, name: "Charlie", age: 23, major: "Chemistry" }   
];
console.log(student);
name1.value = student[0].name;
name2.value = student[1].name;
name3.value = student[2].name;
</script>