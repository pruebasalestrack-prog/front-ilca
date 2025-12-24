const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000"

/**
 * Obtener token del localStorage
 */
const getToken = () => {
  const authData = localStorage.getItem("auth")
  if (authData) {
    const parsed = JSON.parse(authData)
    return parsed.token
  }
  return null
}

/**
 * Login de usuario con API real
 */
export const loginUser = async (email, password) => {
  try {
    
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({ 
        email, 
        password,
        flag_inicio_sesion: 1
      }),
    })

    

    // Si el servidor responde con error
    if (!response.ok) {
      let errorMessage = "Error desconocido"
      
      try {
        const errorData = await response.json()
        console.error("❌ Error del servidor:", errorData)
        errorMessage = errorData.message || errorData.error || `Error ${response.status}`
      } catch (e) {
        // Si no puede parsear JSON, mostrar el texto plano
        const errorText = await response.text()
        console.error("❌ Respuesta de error (texto):", errorText)
        errorMessage = `Error ${response.status}: ${response.statusText}`
      }
      
      throw new Error(errorMessage)
    }

    // Respuesta exitosa
    const data = await response.json()
    

    // 🔒 Guardar contraseña temporalmente para session lock (solo para desbloqueo)
    localStorage.setItem('userPassword', password)

    // Retornar el user completo con companies
    return {
      id: data.user.id,
      email: data.user.email,
      name: data.user.name,
      tipo_usuario: data.user.tipo_usuario,
      companies: data.user.companies || [],
      token: data.token,
      token_type: data.token_type,
      expires_in: data.expires_in,
    }
  } catch (error) {
    console.error("❌ Error en loginUser:", error.message)
    throw error
  }
}

/**
 * Validar contraseña para desbloqueo
 */
export const validateUnlock = async (email, password) => {
  try {
    
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({ 
        email, 
        password,
        flag_inicio_sesion: 1
      }),
    })

    if (response.ok) {
      return true
    }
    
    
    return false
  } catch (error) {
    console.error("❌ Error validando contraseña:", error)
    return false
  }
}

/**
 * Cerrar sesión en el backend
 */
export const logoutApi = async () => {
  try {
    const token = getToken()
    
    if (!token) {
      return { success: true, message: "No había sesión activa" }
    }
    
    const response = await fetch(`${API_BASE_URL}/logout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({ token }),
    })

    const data = await response.json()

    if (response.ok) {
      return { success: true, message: data.message }
    } else {
      console.error("❌ Error en logout:", data)
      return { success: false, message: data.message || "Error al cerrar sesión" }
    }
  } catch (error) {
    console.error("❌ Error en logout API:", error)
    return { success: false, message: error.message }
  }
}

/**
 * Recuperar contraseña
 */
export const recoverPassword = async (email) => {
  try {
    
    const response = await fetch(`${API_BASE_URL}/password/forgot`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({ email }),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.mensaje || errorData.message || "Error al enviar correo de recuperación")
    }

    const data = await response.json()
    
    return data
  } catch (error) {
    console.error("❌ Error en recoverPassword:", error)
    throw error
  }
}