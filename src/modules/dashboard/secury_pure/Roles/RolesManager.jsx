"use client"

import { useState, useEffect } from "react"
import { Shield, Plus, Search, Edit, Trash2, RefreshCw, FileDown, FileSpreadsheet } from "lucide-react"
import AddRolModal from "./AddRolModal"
import SuccessModal from "../Opciones/SuccessModal"
import { rolesService } from "../services/rolesService"
import "./RolesManager.css"

const RolesManager = () => {
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [error, setError] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingRol, setEditingRol] = useState(null)
  const [successModal, setSuccessModal] = useState({ isOpen: false, message: "", type: "success" })

  useEffect(() => {
    loadRoles()
  }, [])

  const loadRoles = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await rolesService.getAll()
      const data = response?.data || response
      setRoles(Array.isArray(data) ? data : [])
      console.log("✅ Roles cargados:", response)
    } catch (error) {
      console.error("❌ Error cargando roles:", error)
      setError(error.message || "Error al cargar los roles")
      setRoles([])
    } finally {
      setLoading(false)
    }
  }

  const filteredRoles = roles.filter(
    (rol) =>
      rol.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rol.id?.toString().includes(searchTerm),
  )

  const handleCreate = () => {
    setEditingRol(null)
    setIsModalOpen(true)
  }

  const handleSave = async (formData) => {
    try {
      if (editingRol) {
        // Actualizar rol
        await rolesService.update(editingRol.id, { nombre: formData.nombre })
        // Actualizar opciones del rol
        if (formData.opciones && formData.opciones.length > 0) {
          const opcionesFormateadas = formData.opciones.map(opcion => ({
            option_id: opcion.option_id || opcion.id,
            group_id: opcion.group_id || null,
            acceso: opcion.acceso || 0
          }))
          await rolesService.updateOpciones(editingRol.id, opcionesFormateadas)
        }
        setIsModalOpen(false)
        setEditingRol(null)
        await loadRoles()
        setSuccessModal({ isOpen: true, message: "El rol ha sido actualizado exitosamente", type: "success" })
      } else {
        // Crear rol
        const opcionesFormateadas = (formData.opciones || []).map(opcion => ({
          option_id: opcion.option_id || opcion.id,
          group_id: opcion.group_id || null,
          acceso: opcion.acceso || 0
        }))
        const dataToSend = {
          nombre: formData.nombre,
          opciones: opcionesFormateadas
        }
        await rolesService.create(dataToSend)
        setIsModalOpen(false)
        await loadRoles()
        setSuccessModal({ isOpen: true, message: "El rol ha sido creado exitosamente", type: "success" })
      }
    } catch (error) {
      console.error("Error al guardar:", error)
      setSuccessModal({ isOpen: true, message: error.message || "Error al guardar el rol", type: "error" })
    }
  }

  const handleEdit = (rol) => {
    setEditingRol(rol)
    setIsModalOpen(true)
  }

  const handleDelete = async (rol) => {
    if (!confirm(`¿Estás seguro de eliminar el rol "${rol.nombre}"?`)) {
      return
    }

    try {
      await rolesService.delete(rol.id)
      await loadRoles()
      setSuccessModal({ isOpen: true, message: "El rol ha sido eliminado exitosamente", type: "success" })
    } catch (error) {
      setSuccessModal({ isOpen: true, message: error.message || "Error al eliminar el rol", type: "error" })
    }
  }

  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank')
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reporte de Roles</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 20px; margin-bottom: 20px; border-radius: 8px; }
          .header h1 { font-size: 24px; margin-bottom: 8px; }
          .header p { font-size: 12px; opacity: 0.9; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th { background: #6366f1; color: white; padding: 10px 8px; text-align: left; font-weight: bold; }
          td { border: 1px solid #e5e7eb; padding: 8px; }
          tr:nth-child(even) { background: #f9fafb; }
          .codigo { font-family: monospace; font-weight: bold; color: #4338ca; }
          @media print {
            body { padding: 10px; }
            .header { break-inside: avoid; }
            table { page-break-inside: auto; }
            tr { page-break-inside: avoid; page-break-after: auto; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Reporte de Roles del Sistema</h1>
          <p>Generado: ${new Date().toLocaleString('es-ES')} | Total: ${roles.length} registros</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
            </tr>
          </thead>
          <tbody>
            ${roles.map(rol => `
              <tr>
                <td class="codigo">${rol.id}</td>
                <td>${rol.nombre}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `
    printWindow.document.write(html)
    printWindow.document.close()
    setTimeout(() => {
      printWindow.print()
    }, 250)
  }

  const handleExportExcel = () => {
    const headers = ["ID", "Nombre"]
    
    const rows = filteredRoles.map((rol) => [
      rol.id,
      rol.nombre
    ])

    const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n")
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `roles_${new Date().toISOString().split("T")[0]}.csv`
    link.click()
    console.log("📊 CSV exportado con éxito")
  }

  return (
    <div className="roles-container">
      <div className="roles-search-bar">
        <Search size={20} />
        <input
          type="text"
          placeholder="Buscar por nombre..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="roles-actions-group">
        <button className="btn-secondary" onClick={loadRoles} disabled={loading}>
          <RefreshCw size={18} className={loading ? "spinning" : ""} />
          Actualizar
        </button>
        <button className="btn-primary" onClick={handleCreate}>
          <Plus size={20} />
          Nuevo Rol
        </button>
        <button className="btn-export btn-export-pdf" onClick={handleExportPDF}>
          <FileDown size={18} />
          PDF
        </button>
        <button className="btn-export btn-export-excel" onClick={handleExportExcel}>
          <FileSpreadsheet size={18} />
          Excel
        </button>
      </div>

      {error && (
        <div className="roles-error">
          <p>❌ {error}</p>
          <button onClick={loadRoles} className="btn-retry">
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <div className="roles-loading">
          <div className="spinner"></div>
          <p>Cargando roles...</p>
        </div>
      ) : (
        <div className="roles-table-container">
          <table className="roles-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoles.map((rol) => (
                <tr key={rol.id}>
                  <td><code className="code-badge">{rol.id}</code></td>
                  <td>{rol.nombre}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon btn-edit" onClick={() => handleEdit(rol)} title="Editar">
                        <Edit size={16} />
                      </button>
                      <button className="btn-icon btn-delete" onClick={() => handleDelete(rol)} title="Eliminar">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredRoles.length === 0 && !error && (
            <div className="roles-empty">
              <Shield size={48} strokeWidth={1} />
              <p>No se encontraron roles</p>
              {searchTerm && (
                <button className="btn-link" onClick={() => setSearchTerm("")}>
                  Limpiar búsqueda
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {isModalOpen && (
        <AddRolModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false)
            setEditingRol(null)
          }}
          onSave={handleSave}
          editingRol={editingRol}
        />
      )}

      {successModal.isOpen && (
        <SuccessModal
          isOpen={successModal.isOpen}
          message={successModal.message}
          type={successModal.type}
          onClose={() => setSuccessModal({ isOpen: false, message: "", type: "success" })}
        />
      )}
    </div>
  )
}

export default RolesManager
