// STANLEY - Configuración de APIs para el sistema ILCA
// Centraliza todas las URLs y configuraciones de las APIs

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  TIMEOUT: 30000, // 30 segundos
  
  // STANLEY - Endpoints específicos
  ENDPOINTS: {
    // Autenticación
    AUTH: {
      LOGIN: '/login',
      LOGOUT: '/logout',
      FORGOT_PASSWORD: '/forgot-password',
      RESET_PASSWORD: '/reset-password'
    },
    
    // Opciones del sistema (SECM_0001)
    OPTIONS: {
      LIST: '/options',
      CREATE: '/options',
      UPDATE: (id) => `/options/${id}`,
      DELETE: (id) => `/options/${id}`,
      SHOW: (id) => `/options/${id}`,
      RESTORE: (id) => `/options/${id}/restore`,
      EXPORT: '/options/export'
    }
  }
}

// STANLEY - Función para obtener headers de autenticación
export const getAuthHeaders = () => {
  const token = localStorage.getItem('token') || sessionStorage.getItem('token')
  
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}

// STANLEY - Función para manejar respuestas de la API
export const handleApiResponse = async (response) => {
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.message || `Error: ${response.status}`)
  }
  
  return data
}

// STANLEY - Función para construir URL con parámetros
export const buildUrl = (endpoint, params = {}) => {
  const url = new URL(`${API_CONFIG.BASE_URL}${endpoint}`)
  
  Object.keys(params).forEach(key => {
    if (params[key] !== null && params[key] !== undefined) {
      url.searchParams.append(key, params[key])
    }
  })
  
  return url.toString()
}