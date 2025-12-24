// STANLEY - Servicio para gestión de opciones del sistema (SECM_0001)
// Conectado a la API de Laravel para CRUD completo de opciones

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const getAuthHeaders = () => {
  let token = null
  
  // Intentar obtener token del objeto auth en localStorage
  try {
    const authData = localStorage.getItem('auth')
    if (authData) {
      const parsed = JSON.parse(authData)
      token = parsed.token
    }
  } catch (error) {
    console.error('❌ Error al obtener token:', error)
  }
  
  // Fallback a token directo o sessionStorage
  if (!token) {
    token = localStorage.getItem('token') || sessionStorage.getItem('token')
  }
  
  console.log('🔐 STANLEY - Token obtenido:', token ? `${token.substring(0, 20)}...` : 'NO HAY TOKEN')
  
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}

const handleApiResponse = async (response) => {
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.message || `Error: ${response.status}`)
  }
  return data
}

export const opcionesService = {
  // STANLEY - Obtener todas las opciones
  getAll: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams({
        per_page: '1000', // Traer todas las opciones sin paginación
        ...params
      })
      const url = `${API_BASE_URL}/options?${queryParams}`
      const headers = getAuthHeaders()
      
      console.log('🔍 STANLEY - Petición a:', url)
      console.log('🔑 STANLEY - Headers:', headers)
      
      const response = await fetch(url, {
        method: 'GET',
        headers
      })
      
      console.log('📡 STANLEY - Response status:', response.status)
      const result = await handleApiResponse(response)
      console.log('✅ STANLEY - Datos recibidos:', result)
      console.log('📊 STANLEY - Tipo de datos:', Array.isArray(result) ? 'Array' : 'Object')
      console.log('📊 STANLEY - Cantidad de items:', Array.isArray(result) ? result.length : (result?.data?.length || 'N/A'))
      return result
    } catch (error) {
      console.error('❌ STANLEY - Error obteniendo opciones:', error)
      throw error
    }
  },

  // STANLEY - Obtener opciones con paginación
  getPaginated: async (page = 1, perPage = 10, search = '') => {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        per_page: perPage.toString(),
        ...(search && { search })
      })
      const url = `${API_BASE_URL}/options?${params}`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      return handleApiResponse(response)
    } catch (error) {
      console.error('❌ STANLEY - Error obteniendo opciones paginadas:', error)
      throw error
    }
  },

  // STANLEY - Obtener opción por ID
  getById: async (id) => {
    try {
      const url = `${API_BASE_URL}/options/${id}`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      return handleApiResponse(response)
    } catch (error) {
      console.error('❌ STANLEY - Error obteniendo opción:', error)
      throw error
    }
  },

  // STANLEY - Crear nueva opción
  create: async (data) => {
    try {
      const url = `${API_BASE_URL}/options`
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      })
      
      return handleApiResponse(response)
    } catch (error) {
      console.error('❌ STANLEY - Error creando opción:', error)
      throw error
    }
  },

  // STANLEY - Actualizar opción existente
  update: async (id, data) => {
    try {
      const url = `${API_BASE_URL}/options/${id}`
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data)
      })
      
      return handleApiResponse(response)
    } catch (error) {
      console.error('❌ STANLEY - Error actualizando opción:', error)
      throw error
    }
  },

  // STANLEY - Eliminar opción
  delete: async (id) => {
    try {
      const url = `${API_BASE_URL}/options/${id}`
      
      const response = await fetch(url, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      
      return handleApiResponse(response)
    } catch (error) {
      console.error('❌ STANLEY - Error eliminando opción:', error)
      throw error
    }
  },

  // STANLEY - Exportar opciones
  export: async () => {
    try {
      const url = `${API_BASE_URL}/options/export`
      
      const response = await fetch(url, {
        method: 'GET',
        headers: getAuthHeaders()
      })
      
      return handleApiResponse(response)
    } catch (error) {
      console.error('❌ STANLEY - Error exportando opciones:', error)
      throw error
    }
  },

  // STANLEY - Restaurar opción eliminada
  restore: async (id) => {
    try {
      const url = `${API_BASE_URL}/options/${id}/restore`
      
      const response = await fetch(url, {
        method: 'POST',
        headers: getAuthHeaders()
      })
      
      return handleApiResponse(response)
    } catch (error) {
      console.error('❌ STANLEY - Error restaurando opción:', error)
      throw error
    }
  }
}