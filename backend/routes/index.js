// router/index.js (ตัวอย่าง)
import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/Login.vue'
import AllData from '../views/alldata.vue'
import Evaluatee from '../views/evaluatee.vue' // Import มา
import Evaluator from '../views/evaluator.vue' // Import มา

const routes = [
  { path: '/login', component: Login },
  { path: '/alldata', component: AllData },
  
  // เพิ่ม 2 บรรทัดนี้
  { path: '/evaluatee', component: Evaluatee },
  { path: '/evaluator', component: Evaluator },
  
  { path: '/', redirect: '/login' } // Default
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router