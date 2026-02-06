import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
  timeout: 5000,
})

// Add Authorization header and logging to all requests
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    console.log('API Request:', {
      method: config.method,
      url: config.url,
      data: config.data,
      headers: {
        ...config.headers,
        Authorization: config.headers.Authorization ? 'Bearer [TOKEN]' : 'None'
      }
    })
    return config
  },
  error => {
    console.error('API Request Error:', error)
    return Promise.reject(error)
  }
)

// Add response interceptor to log responses
api.interceptors.response.use(
  response => {
    console.log('API Response:', {
      status: response.status,
      data: response.data
    })
    return response
  },
  error => {
    console.error('API Response Error:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    })
    return Promise.reject(error)
  }
)

export const getHardware = () => api.get('hardware/')
export const getHardwareById = id => api.get(`hardware/${id}/`)
export const createHardware = data => {
  console.log('createHardware called with data:', data)
  return api.post('hardware/', data)
}
export const updateHardware = (id, data) => api.put(`hardware/${id}/`, data)
export const deleteHardware = id => api.delete(`hardware/${id}/`)

export const getRequests = () => api.get('requests/')
export const createRequest = data => api.post('requests/', data)
export const approveRequest = id => api.post(`requests/${id}/approve/`)
export const rejectRequest = id => api.post(`requests/${id}/reject/`)
export const fulfillRequest = id => api.post(`requests/${id}/fulfill/`)


export default api
