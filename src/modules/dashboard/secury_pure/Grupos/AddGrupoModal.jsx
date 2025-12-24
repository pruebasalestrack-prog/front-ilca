"use client"

import { useState, useEffect } from "react"
import { X, FolderTree, Save } from "lucide-react"
import "./AddGrupoModal.css"

const AddGrupoModal = ({ isOpen, onClose, onSave, grupo }) => {
  const [formData, setFormData] = useState({
    nombre: "",
    tiponivel: "1",
    group_id: ""
  })

  const [gruposPadre, setGruposPadre] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (grupo) {
      setFormData({
        nombre: grupo.nombre || "",
        tiponivel: grupo.tiponivel?.toString() || "1",
        group_id: grupo.group_id?.toString() || ""
      })
    } else {
      setFormData({
        nombre: "",
        tiponivel: "1",
        group_id: ""
      })
    }
  }, [grupo, isOpen])

  useEffect(() => {
    if (isOpen && formData.tiponivel !== "1") {
      loadGruposPadre()
    }
  }, [isOpen, formData.tiponivel])

  const loadGruposPadre = async () => {
    try {
      const { gruposService } = await import("../services/gruposService")
      const data = await gruposService.getByLevel(formData.tiponivel)
      setGruposPadre(data)
    } catch (error) {
      console.error("Error cargando grupos padre:", error)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Si cambia el nivel, resetear grupo padre
    if (name === "tiponivel") {
      setFormData(prev => ({
        ...prev,
        group_id: ""
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const dataToSend = {
        nombre: formData.nombre,
        tiponivel: parseInt(formData.tiponivel)
      }

      // Solo agregar group_id si no es nivel 1 y tiene valor
      if (formData.tiponivel !== "1" && formData.group_id) {
        dataToSend.group_id = parseInt(formData.group_id)
      }

      await onSave(dataToSend)
    } catch (error) {
      console.error("Error al guardar:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content-grupo" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-grupo">
          <div className="modal-title-grupo">
            <FolderTree size={24} />
            <h2>{grupo ? "Editar Grupo/Menú" : "Nuevo Grupo/Menú"}</h2>
          </div>
          <button className="modal-close-grupo" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form-grupo">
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
              placeholder="Ej: Seguridad"
              required
              maxLength={255}
            />
          </div>

          <div className="form-group">
            <label htmlFor="tiponivel">
              Tipo de Nivel <span className="required">*</span>
            </label>
            <select
              id="tiponivel"
              name="tiponivel"
              value={formData.tiponivel}
              onChange={handleChange}
              required
            >
              <option value="1">Nivel 1 - Principal</option>
              <option value="2">Nivel 2 - Subgrupo</option>
              <option value="3">Nivel 3 - Sub-subgrupo</option>
            </select>
          </div>

          {formData.tiponivel !== "1" && (
            <div className="form-group">
              <label htmlFor="group_id">
                Grupo Padre <span className="required">*</span>
              </label>
              <select
                id="group_id"
                name="group_id"
                value={formData.group_id}
                onChange={handleChange}
                required={formData.tiponivel !== "1"}
              >
                <option value="">Seleccione un grupo padre</option>
                {gruposPadre.map((gp) => (
                  <option key={gp.hijo_id} value={gp.hijo_id}>
                    {gp.hijo}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="modal-actions-grupo">
            <button type="button" className="btn-cancel-grupo" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-save-grupo" disabled={loading}>
              <Save size={18} />
              {loading ? "Guardando..." : grupo ? "Actualizar" : "Crear"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddGrupoModal
