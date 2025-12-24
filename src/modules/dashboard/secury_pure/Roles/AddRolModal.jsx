"use client"

import { useState, useEffect } from "react"
import { X, Shield, Save, Search, Plus, Trash2 } from "lucide-react"
import { opcionesService } from "../services/opcionesService"
import { rolesService } from "../services/rolesService"
import "./AddRolModal.css"

const AddRolModal = ({ isOpen, onClose, onSave, editingRol }) => {
  const [formData, setFormData] = useState({ nombre: "" })
  const [opciones, setOpciones] = useState([])
  const [opcionesAsignadas, setOpcionesAsignadas] = useState([])
  const [searchOpcion, setSearchOpcion] = useState("")
  const [loading, setLoading] = useState(false)
  const [loadingOpciones, setLoadingOpciones] = useState(false)

  useEffect(() => {
    if (editingRol) {
      console.log("📝 Rol en edición:", editingRol)
      setFormData({ nombre: editingRol.nombre || "" })
    } else {
      console.log("➕ Modo creación")
      setFormData({ nombre: "" })
      setOpcionesAsignadas([])
    }
  }, [editingRol])

  useEffect(() => {
    if (isOpen) {
      console.log("🚪 Modal abierto")
      loadOpciones()
      if (editingRol?.id) {
        console.log("🔄 Cargando opciones asignadas para rol:", editingRol.id)
        loadOpcionesAsignadas()
      } else {
        console.log("➕ Modo creación - sin opciones previas")
      }
    } else {
      console.log("🚪 Modal cerrado - limpiando estado")
      setOpcionesAsignadas([])
    }
  }, [isOpen, editingRol?.id])

  const loadOpciones = async () => {
    try {
      setLoadingOpciones(true)
      const response = await opcionesService.getAll()
      const data = response?.data || response
      setOpciones(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("Error cargando opciones:", error)
      setOpciones([])
    } finally {
      setLoadingOpciones(false)
    }
  }

  const loadOpcionesAsignadas = async () => {
    if (!editingRol?.id) {
      console.log("⚠️ No hay rol para cargar opciones")
      return
    }
    try {
      console.log("🔍 Cargando opciones para rol ID:", editingRol.id)
      // Usar getById porque la ruta /roles/{id}/opciones puede fallar en el backend
      const response = await rolesService.getById(editingRol.id)
      console.log("📡 Respuesta completa de getOpciones:", response)
      let data = response?.data || response

      // Algunos endpoints devuelven wrapper extra: { success: true, data: { data: { ... } } }
      if (data && data.data) {
        data = data.data
      }

      // Si la respuesta es un array, puede ser:
      // - un array de opciones (directo)
      // - o un array de roles (cuando el backend responde mal) => buscar el rol por id y usar su 'opciones'
      let opcionesArray = []
      if (Array.isArray(data)) {
        if (data.length > 0 && data[0] && data[0].opciones !== undefined) {
          // array de roles
          const roleItem = data.find(r => String(r.id) === String(editingRol.id)) || data[0]
          console.log('ℹ️ API devolvió array de roles, usando role:', roleItem?.id)
          opcionesArray = Array.isArray(roleItem?.opciones) ? roleItem.opciones : []
        } else {
          // array directo de opciones
          opcionesArray = data
        }
      } else {
        opcionesArray = Array.isArray(data.opciones) ? data.opciones : []
      }


      const normalize = (o) => ({
        id: o.option_id ?? o.id,
        codigo: o.url ?? o.codigo ?? '',
        nombre: o.option_nombre ?? o.nombre ?? '',
        create: o.est_create === 1 || o.est_create === '1' || o.create === 1 || o.create === '1',
        read: o.est_read === 1 || o.est_read === '1' || o.read === 1 || o.read === '1',
        update: o.est_update === 1 || o.est_update === '1' || o.update === 1 || o.update === '1',
        delete: o.est_delete === 1 || o.est_delete === '1' || o.delete === 1 || o.delete === '1',
        print: o.est_print === 1 || o.est_print === '1' || o.print === 1 || o.print === '1',
        export: o.est_export === 1 || o.est_export === '1' || o.export === 1 || o.export === '1',
        comod1: o.est_comod1 === 1 || o.est_comod1 === '1' || o.comod1 === 1 || o.comod1 === '1',
        comod2: o.est_comod2 === 1 || o.est_comod2 === '1' || o.comod2 === 1 || o.comod2 === '1',
        comod3: o.est_comod3 === 1 || o.est_comod3 === '1' || o.comod3 === 1 || o.comod3 === '1',
        comod4: o.est_comod4 === 1 || o.est_comod4 === '1' || o.comod4 === 1 || o.comod4 === '1',
        comod5: o.est_comod5 === 1 || o.est_comod5 === '1' || o.comod5 === 1 || o.comod5 === '1'
      })

      const opcionesNormalizadas = opcionesArray.map(normalize)
      console.log("✅ Opciones asignadas procesadas:", opcionesNormalizadas)
      console.log("📊 Cantidad de opciones:", opcionesNormalizadas.length)

      setOpcionesAsignadas(opcionesNormalizadas)
    } catch (error) {
      console.error("❌ Error cargando opciones asignadas:", error)
      // No usar fallback: si la API falla, mostrar lista vacía (solo datos de la API)
      setOpcionesAsignadas([])
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleAgregarOpcion = (opcion) => {
    const exists = opcionesAsignadas.find(o => String(o.id) === String(opcion.id))
    if (!exists) {
      const newO = {
        id: opcion.id,
        codigo: opcion.codigo ?? opcion.url ?? '',
        nombre: opcion.nombre ?? opcion.option_nombre ?? '',
        create: opcion.est_create === 1 || opcion.est_create === '1' || false,
        read: opcion.est_read === 1 || opcion.est_read === '1' || false,
        update: opcion.est_update === 1 || opcion.est_update === '1' || false,
        delete: opcion.est_delete === 1 || opcion.est_delete === '1' || false,
        print: opcion.est_print === 1 || opcion.est_print === '1' || false,
        export: opcion.est_export === 1 || opcion.est_export === '1' || false,
        comod1: opcion.est_comod1 === 1 || opcion.est_comod1 === '1' || false,
        comod2: opcion.est_comod2 === 1 || opcion.est_comod2 === '1' || false,
        comod3: opcion.est_comod3 === 1 || opcion.est_comod3 === '1' || false,
        comod4: opcion.est_comod4 === 1 || opcion.est_comod4 === '1' || false,
        comod5: opcion.est_comod5 === 1 || opcion.est_comod5 === '1' || false
      }
      setOpcionesAsignadas(prev => [...prev, newO])
    }
  }

  const handleQuitarOpcion = (opcionId) => {
    setOpcionesAsignadas(prev => prev.filter(o => o.id !== opcionId))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const opcionesFormateadas = opcionesAsignadas.map(opcion => ({
        option_id: opcion.id,
        group_id: null,
        acceso: 0
      }))
      await onSave({
        ...formData,
        opciones: opcionesFormateadas
      })
    } catch (error) {
      console.error("Error al guardar:", error)
    } finally {
      setLoading(false)
    }
  }

  const opcionesDisponibles = opciones.filter(opcion => {
    const yaAsignada = opcionesAsignadas.find(o => String(o.id) === String(opcion.id))
    const coincideBusqueda = opcion.nombre?.toLowerCase().includes(searchOpcion.toLowerCase()) ||
                            opcion.codigo?.toLowerCase().includes(searchOpcion.toLowerCase())
    return !yaAsignada && coincideBusqueda
  })

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content-rol modal-content-rol-large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-rol">
          <div className="modal-title-rol">
            <Shield size={24} />
            <h2>{editingRol ? "Editar Rol" : "Nuevo Rol"}</h2>
          </div>
          <button className="modal-close-rol" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form-rol">
          <div className="form-group">
            <label htmlFor="nombre">
              Nombre <span className="required">*</span>
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              placeholder="Ej: Administrador"
              required
              maxLength={100}
            />
          </div>

          {/* Tabla de Opciones Disponibles */}
          <div className="opciones-section">
            <h3>Opciones Disponibles</h3>
            <div className="opciones-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Buscar opciones..."
                value={searchOpcion}
                onChange={(e) => setSearchOpcion(e.target.value)}
              />
            </div>

            {loadingOpciones ? (
              <div className="opciones-loading">
                <div className="spinner-small"></div>
                <p>Cargando opciones...</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="opciones-table">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Nombre</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {opcionesDisponibles.map((opcion) => (
                      <tr key={opcion.id}>
                        <td><code className="code-badge-small">{opcion.codigo}</code></td>
                        <td>{opcion.nombre}</td>
                        <td>
                          <button
                            type="button"
                            className="btn-icon-small btn-add"
                            onClick={() => handleAgregarOpcion(opcion)}
                            title="Agregar"
                          >
                            <Plus size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {opcionesDisponibles.length === 0 && (
                  <p className="no-opciones">No hay opciones disponibles</p>
                )}
              </div>
            )}
          </div>

          {/* Tabla de Opciones Asignadas */}
          <div className="opciones-section">
            <h3>Opciones Asignadas al Rol ({opcionesAsignadas.length})</h3>
            <div className="table-wrapper table-wrapper-assigned">
              <table className="opciones-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Permisos</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {opcionesAsignadas.map((opcion) => (
                    <tr key={opcion.id}>
                      <td><code className="code-badge-small">{opcion.codigo}</code></td>
                      <td>{opcion.nombre}</td>
                      <td>
                        <div className="permisos-badges">
                          {opcion.create && <span className="permiso-badge">Crear</span>}
                          {opcion.read && <span className="permiso-badge">Leer</span>}
                          {opcion.update && <span className="permiso-badge">Editar</span>}
                          {opcion.delete && <span className="permiso-badge">Eliminar</span>}
                          {opcion.print && <span className="permiso-badge">Imprimir</span>}
                          {opcion.export && <span className="permiso-badge">Exportar</span>}
                          {opcion.comod1 && <span className="permiso-badge">Comod1</span>}
                          {opcion.comod2 && <span className="permiso-badge">Comod2</span>}
                          {opcion.comod3 && <span className="permiso-badge">Comod3</span>}
                          {opcion.comod4 && <span className="permiso-badge">Comod4</span>}
                          {opcion.comod5 && <span className="permiso-badge">Comod5</span>}
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-icon-small btn-remove"
                          onClick={() => handleQuitarOpcion(opcion.id)}
                          title="Quitar"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {opcionesAsignadas.length === 0 && (
                <p className="no-opciones">No hay opciones asignadas</p>
              )}
            </div>
          </div>

          <div className="modal-actions-rol">
            <button type="button" className="btn-cancel-rol" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-save-rol" disabled={loading}>
              <Save size={18} />
              {loading ? "Guardando..." : editingRol ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddRolModal
