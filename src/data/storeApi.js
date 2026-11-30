import { api } from './catalogApi'

function bearer(token) {
  return { headers: { Authorization: `Bearer ${token}` } }
}

export async function loadSession(token, signal) {
  const { data } = await api.get('/api/v1/users/me', { ...bearer(token), signal })
  return { ...data, token }
}

export async function login(credentials) {
  const { data } = await api.post('/api/v1/auth/login', credentials)
  return loadSession(data.token)
}

export function saveApiProduct(token, id, product) {
  return id === null
    ? api.post('/api/v1/products', product, bearer(token))
    : api.put(`/api/v1/products/${id}`, product, bearer(token))
}

export function deleteApiProduct(token, id) {
  return api.delete(`/api/v1/products/${id}`, bearer(token))
}

export function sendContactMessage(message) {
  return api.post('/api/v1/contact', message)
}

export async function listContactMessages(token, signal) {
  const { data } = await api.get('/api/v1/contact', { ...bearer(token), signal })
  return data
}
