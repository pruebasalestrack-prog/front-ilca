"use client"
import { useState, useEffect } from "react"
import { X, Save, Tag, CheckCircle } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import "./AddOptionModal.css"

const AddOptionModal = ({ isOpen, onClose, onSave, option }) => {
  const [formData, setFormData] = useState({
    nombre: "",
    url: "",
    permisos: []
  })

  const permisosDisponibles = [
    { id: "Crear", label: "Crear", color: "#10b981" },
    { id: "Consultar", label: "Consultar", color: "#3b82f6" },
    { id: "Editar", label: "Editar", color: "#f59e0b" },
    { id: "Eliminar", label: "Eliminar", color: "#ef4444" },
    { id: "Imprimir", label: "Imprimir", color: "#8b5cf6" },
    { id: "Exportar", label: "Exportar", color: "#06b6d4" },
    { id: "1", label: "Comodín 1", color: "#ec4899" },
    { id: "2", label: "Comodín 2", color: "#f97316" },
    { id: "3", label: "Comodín 3", color: "#84cc16" },
    { id: "4", label: "Comodín 4", color: "#14b8a6" },
    { id: "5", label: "Comodín 5", color: "#6366f1" },
    { id: "6", label: "Comodín 6", color: "#a855f7" },
    { id: "7", label: "Comodín 7", color: "#f43f5e" },
    { id: "8", label: "Comodín 8", color: "#eab308" },
    { id: "9", label: "Comodín 9", color: "#22c55e" },
    { id: "10", label: "Comodín 10", color: "#0ea5e9" }
  ]

  useEffect(() => {
    if (isOpen) {
      if (option) {
        // Modo edición: cargar permisos existentes
        const permisosActivos = []
        const permisoMap = {
          est_create: "Crear",
          est_read: "Consultar",
          est_update: "Editar",
          est_delete: "Eliminar",
          est_print: "Imprimir",
          est_export: "Exportar",
          est_comod1: "1",
          est_comod2: "2",
          est_comod3: "3",
          est_comod4: "4",
          est_comod5: "5",
          est_comod6: "6",
          est_comod7: "7",
          est_comod8: "8",
          est_comod9: "9",
          est_comod10: "10"
        }

        Object.entries(permisoMap).forEach(([key, value]) => {
          if (option[key] === 1 || option[key] === "1") {
            permisosActivos.push(value)
          }
        })

        console.log("📝 Cargando opción para editar:", option)
        console.log("✅ Permisos activos:", permisosActivos)

        setFormData({
          nombre: option.nombre || "",
          url: option.url || "",
          permisos: permisosActivos
        })
      } else {
        setFormData({ nombre: "", url: "", permisos: [] })
      }
    }
  }, [option, isOpen])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const togglePermiso = (permisoId) => {
    if (formData.permisos.includes(permisoId)) {
      setFormData({
        ...formData,
        permisos: formData.permisos.filter(p => p !== permisoId)
      })
    } else {
      setFormData({
        ...formData,
        permisos: [...formData.permisos, permisoId]
      })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave(formData)
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        className="add-modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="add-modal-box"
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 50 }}
          transition={{ type: "spring", duration: 0.5 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header moderno */}
          <div className="add-modal-header">
            <div className="add-modal-header-content">
              <div className="add-modal-icon-wrapper">
                <Tag size={24} />
              </div>
              <div>
                <h2 className="add-modal-title">
                  {option ? "Editar Opción" : "Nueva Opción"}
                </h2>
                <p className="add-modal-subtitle">
                  {option ? "Actualiza la información de la opción" : "Completa los campos para crear una nueva opción del sistema"}
                </p>
              </div>
            </div>
            <button className="add-modal-close" onClick={onClose}>
              <X size={22} />
            </button>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="add-modal-form">
            <div className="add-form-grid">
              <div className="add-form-group">
                <label className="add-label">
                  Nombre de la Opción <span className="add-required">*</span>
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Ej: Gestión de Usuarios"
                  className="add-input"
                  required
                  maxLength={100}
                />
              </div>

              <div className="add-form-group">
                <label className="add-label">
                  Código URL <span className="add-required">*</span>
                </label>
                <input
                  type="text"
                  name="url"
                  value={formData.url}
                  onChange={handleChange}
                  placeholder="Ej: SECM_0001"
                  className="add-input"
                  required
                  maxLength={100}
                />
              </div>
            </div>

            <div className="add-form-group-full">
              <label className="add-label">
                Permisos y Acciones
                <span className="add-permisos-count">
                  {formData.permisos.length} seleccionados
                </span>
              </label>
              <div className="add-permisos-grid">
                {permisosDisponibles.map((permiso) => (
                  <motion.button
                    key={permiso.id}
                    type="button"
                    className={`add-permiso-chip ${formData.permisos.includes(permiso.id) ? 'active' : ''}`}
                    onClick={() => togglePermiso(permiso.id)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      '--chip-color': permiso.color,
                      background: formData.permisos.includes(permiso.id) 
                        ? permiso.color 
                        : 'transparent',
                      borderColor: permiso.color,
                      color: formData.permisos.includes(permiso.id) 
                        ? 'white' 
                        : permiso.color
                    }}
                  >
                    {formData.permisos.includes(permiso.id) && (
                      <CheckCircle size={16} className="add-check-icon" />
                    )}
                    {permiso.label}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Footer con botones */}
            <div className="add-modal-footer">
              <button 
                type="button" 
                className="add-btn-cancel" 
                onClick={onClose}
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                className="add-btn-save"
              >
                <Save size={18} />
                {option ? "Guardar Cambios" : "Crear Opción"}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default AddOptionModal
