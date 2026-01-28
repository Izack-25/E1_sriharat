<template>
    <div>
        <h1>Exam 09</h1>
        <p>{{ message }}</p>
        <h1>{{ name }}</h1>
    </div>
</template>

<script setup> 
import {ref, onMounted} from "vue"; 

const message = ref("Hello Vue 3");
const name = ref("");

onMounted(() => {
    name.value = 1+4;
});

</script>