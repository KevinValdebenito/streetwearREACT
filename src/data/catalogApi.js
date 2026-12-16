import axios from 'axios'
import { useEffect, useState } from 'react'
import { readStorage, removeStorage, writeStorage } from './storage'

const baseURL = import.meta.env.VITE_CATALOG_API_URL
export const apiCatalogEnabled = Boolean(baseURL)
export const api = axios.create({ baseURL, timeout: 8000 })
export const API_TOKEN_KEY = 'CAOS-api-token'
export const API_REFRESH_TOKEN_KEY = 'CAOS-api-refresh-token'

let refreshPromise = null

function clearApiSession() {
  removeStorage(API_TOKEN_KEY)
  removeStorage(API_REFRESH_TOKEN_KEY)
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('caos:session-expired'))
}

if (api.interceptors?.response) {
  api.interceptors.response.use((response) => response, async (error) => {
    const request = error.config
    const url = request?.url ?? ''
    if (error.response?.status !== 401 || !request || request._caosRetry
      || url.includes('/auth/login') || url.includes('/auth/refresh')) {
      return Promise.reject(error)
    }

    request._caosRetry = true
    const refreshToken = readStorage(API_REFRESH_TOKEN_KEY, null)
    if (!refreshToken) {
      clearApiSession()
      return Promise.reject(error)
    }

    try {
      if (!refreshPromise) {
        refreshPromise = api.post('/api/v1/auth/refresh', { refreshToken })
          .then(({ data }) => {
            if (!data.token || !data.refreshToken) {
              throw new Error('La API no devolvió los nuevos tokens.')
            }
            writeStorage(API_TOKEN_KEY, data.token)
            writeStorage(API_REFRESH_TOKEN_KEY, data.refreshToken)
            if (typeof window !== 'undefined') {
              window.dispatchEvent(new CustomEvent('caos:session-refreshed', {
                detail: { token: data.token, refreshToken: data.refreshToken }
              }))
            }
            return data.token
          })
          .catch((refreshError) => {
            if ([400, 401].includes(refreshError.response?.status)) clearApiSession()
            throw refreshError
          })
          .finally(() => {
            refreshPromise = null
          })
      }

      const token = await refreshPromise
      request.headers = { ...request.headers, Authorization: `Bearer ${token}` }
      return api.request(request)
    } catch (refreshError) {
      return Promise.reject(refreshError)
    }
  })
}

export function useApiCatalog() {
  const [catalog, setCatalog] = useState({
    status: apiCatalogEnabled ? 'loading' : 'local',
    products: []
  })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!apiCatalogEnabled) return

    const controller = new AbortController()

    async function load() {
      try {
        const { data } = await api.get('/api/v1/products', { signal: controller.signal })
        if (!Array.isArray(data)) throw new Error('La API no devolvió una lista')
        if (!controller.signal.aborted) setCatalog({ status: 'ready', products: data })
      } catch {
        if (!controller.signal.aborted) setCatalog({ status: 'error', products: [] })
      }
    }

    load()
    return () => controller.abort()
  }, [attempt])

  return {
    ...catalog,
    retry() {
      setCatalog({ status: 'loading', products: [] })
      setAttempt((current) => current + 1)
    }
  }
}
