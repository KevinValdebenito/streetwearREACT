import { api, API_REFRESH_TOKEN_KEY, API_TOKEN_KEY } from './catalogApi'
import { readStorage, writeStorage } from './storage'

function bearer(token) {
  return { headers: { Authorization: `Bearer ${token}` } }
}

export async function loadSession(token, signal) {
  const { data } = await api.get('/api/v1/users/me', { ...bearer(token), signal })
  return {
    ...data,
    token: readStorage(API_TOKEN_KEY, token),
    refreshToken: readStorage(API_REFRESH_TOKEN_KEY, null)
  }
}

export async function listOrders(token, signal) {
  const { data } = await api.get('/api/v1/orders', { ...bearer(token), signal })
  return data
}

export async function createOrder(token, order) {
  const { data } = await api.post('/api/v1/orders', order, bearer(token))
  return data
}

export async function changeApiOrderStatus(token, id, status) {
  const { data } = await api.patch(`/api/v1/orders/${id}/status`, { status }, bearer(token))
  return data
}

export function getApiErrorMessage(error, fallback) {
  const message = error.response?.data?.message ?? error.response?.data?.detail
  return typeof message === 'string' && message.trim() ? message : fallback
}

export async function login(credentials) {
  const { data } = await api.post('/api/v1/auth/login', credentials)
  writeStorage(API_TOKEN_KEY, data.token)
  writeStorage(API_REFRESH_TOKEN_KEY, data.refreshToken)
  return loadSession(data.token)
}

export async function register(account) {
  const { data } = await api.post('/api/v1/auth/register', account)
  return data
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
