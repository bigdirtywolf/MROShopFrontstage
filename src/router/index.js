import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    redirect: '/TestPage',
  },
  {
    path: '/TestPage',
    name: 'TestPage',
    component: () => import('@/views/TestPage.vue'),
    meta: {
      title: '测试',
    },
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
