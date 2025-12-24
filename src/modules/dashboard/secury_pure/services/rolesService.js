// src/dashboard/modules/secury-pure/services/rolesService.js

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const getAuthToken = () => {
  const token = localStorage.getItem('token')
  return token || ''
}

const getHeaders = () => {
  const token = getAuthToken()
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || `Error: ${response.status}`)
  }
  return response.json()
}

export const rolesService = {
  getAll: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/roles`, {
        method: 'GET',
        headers: getHeaders()
      })
      return handleResponse(response)
    } catch (error) {
      console.error('❌ Error obteniendo roles:', error)
      throw error
    }
  },

  getById: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
        method: 'GET',
        headers: getHeaders()
      })
      return handleResponse(response)
    } catch (error) {
      console.error('❌ Error obteniendo rol:', error)
      throw error
    }
  },

  getOpciones: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/roles/${id}/opciones`, {
        method: 'GET',
        headers: getHeaders()
      })
      return handleResponse(response)
    } catch (error) {
      console.error('❌ Error obteniendo opciones del rol:', error)
      throw error
    }
  },

  create: async (data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/roles`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(data)
      })
      return handleResponse(response)
    } catch (error) {
      console.error('❌ Error creando rol:', error)
      throw error
    }
  },

  update: async (id, data) => {
    try {
      const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(data)
      })
      return handleResponse(response)
    } catch (error) {
      console.error('❌ Error actualizando rol:', error)
      throw error
    }
  },

  updateOpciones: async (id, opciones) => {
    try {
      const response = await fetch(`${API_BASE_URL}/roles/${id}/opciones`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ opciones: opciones })
      })
      return handleResponse(response)
    } catch (error) {
      console.error('❌ Error actualizando opciones del rol:', error)
      throw error
    }
  },

  delete: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      })
      return handleResponse(response)
    } catch (error) {
      console.error('❌ Error eliminando rol:', error)
      throw error
    }
  },

  getPermissions: async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/roles/${id}/permisos`, {
        method: 'GET',
        headers: getHeaders()
      })
      return handleResponse(response)
    } catch (error) {
      console.error('❌ Error obteniendo permisos del rol:', error)
      throw error
    }
  },

  updatePermissions: async (id, permisos) => {
    try {
      const response = await fetch(`${API_BASE_URL}/roles/${id}/permisos`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(permisos)
      })
      return handleResponse(response)
    } catch (error) {
      console.error('❌ Error actualizando permisos:', error)
      throw error
    }
  }
}