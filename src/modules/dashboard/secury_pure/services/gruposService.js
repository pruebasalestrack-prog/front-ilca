const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const getAuthToken = () => {
  const authData = localStorage.getItem('auth')
  if (authData) {
    const parsed = JSON.parse(authData)
    return parsed.token
  }
  return null
}

const getHeaders = () => {
  const token = getAuthToken()
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}

const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || `Error: ${response.status}`)
  }
  const data = await response.json()
  return data.data || data
}

export const gruposService = {
  getAll: async () => {
    const response = await fetch(`${API_BASE_URL}/groups`, {
      method: 'GET',
      headers: getHeaders()
    })
    return handleResponse(response)
  },

  getById: async (id) => {
    const response = await fetch(`${API_BASE_URL}/groups/${id}`, {
      method: 'GET',
      headers: getHeaders()
    })
    return handleResponse(response)
  },

  getByLevel: async (nivel) => {
    const response = await fetch(`${API_BASE_URL}/groups/by-level?nivel=${nivel}`, {
      method: 'GET',
      headers: getHeaders()
    })
    return handleResponse(response)
  },

  create: async (data) => {
    const response = await fetch(`${API_BASE_URL}/groups`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    return handleResponse(response)
  },

  update: async (id, data) => {
    const response = await fetch(`${API_BASE_URL}/groups/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    })
    return handleResponse(response)
  },

  delete: async (id) => {
    const response = await fetch(`${API_BASE_URL}/groups/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    })
    return handleResponse(response)
  }
}