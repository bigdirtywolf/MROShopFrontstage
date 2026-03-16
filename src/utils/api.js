import axios from 'axios'

const createRequest = (baseUrl) => {
  const request = axios.create({
    baseURL: baseUrl,
    timeout: 10000,
  })
  return request
}

const frontendAPI = createRequest('/frontend')

const api = {
  auth: {
    login: (params) => frontendAPI.get('/auth/login', {params}),
    update: (data) => frontendAPI.put('/auth', data),
    charge: (data) => frontendAPI.put('/auth/charge', data),
    me: () => frontendAPI.get('/auth/me', {params: {id: JSON.parse(localStorage.getItem('user'))?.id}}),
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
