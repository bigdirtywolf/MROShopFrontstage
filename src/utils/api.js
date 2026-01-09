import axios from 'axios'

const createRequest = (baseUrl) => {
  const request = axios.create({
    baseURL: baseUrl,
    timeout: 10000,
  })
  return request
}

const testAPI = createRequest('/frontend')

const api = {
  test: {
    test: () => testAPI.get('/hello'),
    testdbGet: () => testAPI.get('/hello/get'),
    testDbAdd: () => testAPI.post('/hello/add'),
    testdbUpdate: () => testAPI.put('/hello/update'),
    testdbDelete: () => testAPI.delete('/hello/delete'),
  },

  get: (url, config) => request.get(url, config),
  post: (url, data, config) => request.post(url, data, config),
  put: (url, data, config) => request.put(url, data, config),
  delete: (url, config) => request.delete(url, config),
}

export default api
