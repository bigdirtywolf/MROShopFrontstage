import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'

const createRequest = (baseUrl) => {
  const request = axios.create({
    baseURL: baseUrl,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    }
  })

  request.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem('token')
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }

      return config
    },
    (error) => {
      console.log(error)
      return Promise.reject(error);
    }
  )

  request.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      switch(error.response.status) {
        case 401:
          ElMessage.error('登录过期，请重新登录')
          localStorage.clear()
          router.push('/login')
        break;
      }

      console.log(error)
      return Promise.reject(error);
    }
  )

  return request
}

const frontendAPI = createRequest('/frontend')
const commonAPI = createRequest('/common')

const api = {
  auth: {
    login: (params) => frontendAPI.get('/auth/login', {params}),
    update: (data) => frontendAPI.put('/auth', data),
    charge: (data) => frontendAPI.put('/auth/charge', data),
    me: () => frontendAPI.get('/auth/me', {params: {id: JSON.parse(localStorage.getItem('user'))?.id}}),
    register: (data) => frontendAPI.post('/auth/register', data),
  },

  dashboard: {
    getDashboardTagsData: () => frontendAPI.get('/dashboard/tags'),
    getOrderData: () => frontendAPI.get('/dashboard/order'),
    getSpendData: (params) => frontendAPI.get('/dashboard/spend', {params}),
  },

  address: {
    getRegionList: () => commonAPI.get('/address'),
    getAddressList: () => frontendAPI.get('/address'),
    addAddress: (data) => frontendAPI.post('/address', data),
    defaultAddress: (id, data) => frontendAPI.put(`/address/default/${id}`, data),
    deleteAddress: (id) => frontendAPI.delete(`/address/${id}`),
    updateAddress: (data) => frontendAPI.put('/address', data),
  },

  product: {
    getCategoryList: () => frontendAPI.get('/product/category'),
    getProducts: (params) => frontendAPI.get('/product', {params}),
    getProductDetails: (id) => frontendAPI.get(`/product/${id}`),
    buy: (data) => frontendAPI.post('/product/buy', data),
  },

  cart: {
    getCart: (userId, params) => frontendAPI.get(`/cart/${userId}`, {params}),
    addCart: (userId, data) => frontendAPI.post(`/cart/${userId}`, {
      ...data,
      action: 'add',
    }),
    updateCart: (userId, data) => frontendAPI.post(`/cart/${userId}`, {
      ...data,
      action: 'update',
    }),
    pay: (data) => frontendAPI.post('/cart/pay', data),
  },

  order: {
    getOrders: (params) => frontendAPI.get('/order', {params}),
    changeOrderStatus: (id, data) => frontendAPI.put(`/order/${id}`, data),
    getOrderItemDetails: (id) => frontendAPI.get(`/order/item/${id}`),
  },

  get: (url, config) => request.get(url, config),
  post: (url, data, config) => request.post(url, data, config),
  put: (url, data, config) => request.put(url, data, config),
  delete: (url, config) => request.delete(url, config),
}

export default api
