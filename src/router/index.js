import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: {
      title: '登录',
    },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: {
      title: '注册',
    },
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/components/Layout.vue'),
    redirect: '/dashboard',
    children: [{
      path: '/dashboard',
      name: 'Dashboard',
      component: () => import('@/views/Dashboard.vue'),
      meta: {
        title: '主页'
      }
    }, {
      path: '/product',
      name: 'Product',
      component: () => import('@/views/Product.vue'),
      meta: {
        title: '商城'
      }
    }, {
      path: '/order',
      name: 'Order',
      component: () => import('@/views/Order.vue'),
      meta: {
        title: '订单管理'
      }
    }, {
      path: '/cart',
      name: 'Cart',
      component: () => import('@/views/Cart.vue'),
      meta: {
        title: '购物车'
      }
    }, {
      path: '/me',
      name: 'Me',
      component: () => import('@/views/Me.vue'),
      meta: {
        title: '账号管理'
      }
    },]
  },
  {
    path: '/product-details/:id',
    name: 'ProductDetails',
    component: () => import('@/views/ProductDetails.vue'),
    meta: {
      title: '商品详情',
    }
  },
  {
    path: '/404',
    name: '404',
    component: () => import('@/views/404.vue'),
    meta: {
      title: '页面不存在',
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/404'
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to, from, next) => {
  const whiteList = [
    '/register',
    '/login',
    '/',
    '/404',
  ]

  const isAuthenticated = JSON.parse(localStorage.getItem('user'))?.user_type === 'user'
  const requiresAuth = !whiteList.some(item => to.path === item || to.path.startsWith(item + '/'))

  if(!isAuthenticated && requiresAuth) {
    next('/login')
  } else {
    if (to.meta.title) {
      document.title = to.meta.title + '-MRO商城'
    }
    next()
  }
})

export default router
