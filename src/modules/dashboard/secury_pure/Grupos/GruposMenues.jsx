"use client"

import { useState, useEffect } from "react"
import { FolderTree, Plus, Search, Edit, Trash2, RefreshCw, FileDown, FileSpreadsheet } from "lucide-react"
import AddGrupoModal from "./AddGrupoModal"
import SuccessModal from "../Opciones/SuccessModal"
import { gruposService } from "../services/gruposService"
import "./GruposMenues.css"

const GruposMenues = () => {
  const [grupos, setGrupos] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [error, setError] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingGrupo, setEditingGrupo] = useState(null)
  const [successModal, setSuccessModal] = useState({ isOpen: false, message: "", type: "success" })

  useEffect(() => {
    loadGrupos()
  }, [])

  const loadGrupos = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await gruposService.getAll()
      setGrupos(data)
      
    } catch (error) {
      console.error("❌ Error cargando grupos:", error)
      setError(error.message || "Error al cargar los grupos")
      setGrupos([])
    } finally {
      setLoading(false)
    }
  }

  const filteredGrupos = grupos.filter(
    (grupo) =>
      grupo.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      grupo.id?.toString().includes(searchTerm),
  )

  const handleCreate = () => {
    setEditingGrupo(null)
    setIsModalOpen(true)
  }

  const handleSave = async (formData) => {
    try {
      if (editingGrupo) {
        await gruposService.update(editingGrupo.id, formData)
        setIsModalOpen(false)
        setEditingGrupo(null)
        await loadGrupos()
        setSuccessModal({ isOpen: true, message: "El grupo ha sido actualizado exitosamente", type: "success" })
      } else {
        await gruposService.create(formData)
        setIsModalOpen(false)
        await loadGrupos()
        setSuccessModal({ isOpen: true, message: "El grupo ha sido creado exitosamente", type: "success" })
      }
    } catch (error) {
      console.error("Error al guardar:", error)
      setSuccessModal({ isOpen: true, message: error.message || "Error al guardar el grupo", type: "error" })
    }
  }

  const handleEdit = (grupo) => {
    setEditingGrupo(grupo)
    setIsModalOpen(true)
  }

  const handleDelete = async (grupo) => {
    if (!confirm(`¿Estás seguro de eliminar el grupo "${grupo.nombre}"?`)) {
      return
    }

    try {
      await gruposService.delete(grupo.id)
      await loadGrupos()
      setSuccessModal({ isOpen: true, message: "El grupo ha sido eliminado exitosamente", type: "success" })
    } catch (error) {
      setSuccessModal({ isOpen: true, message: error.message || "Error al eliminar el grupo", type: "error" })
    }
  }

  const getNivelLabel = (tipo) => {
    return tipo || "N/A"
  }

  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank')
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reporte de Grupos/Menús</title>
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
          .nivel { text-align: center; }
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
          <h1>Reporte de Grupos/Menús del Sistema</h1>
          <p>Generado: ${new Date().toLocaleString('es-ES')} | Total: ${grupos.length} registros</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Código</th>
              <th>Nombre</th>
              <th>Nivel</th>
              <th>Grupo Padre</th>
              <th>Icono</th>
              <th>Orden</th>
            </tr>
          </thead>
          <tbody>
            ${grupos.map(grupo => `
              <tr>
                <td>${grupo.id}</td>
                <td>${grupo.nombre}</td>
                <td class="nivel">${grupo.tipo}</td>
                <td>${grupo.nivel_superior || '-'}</td>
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
    const headers = ["ID", "Nombre", "Tipo", "Nivel Superior"]
    
    const rows = filteredGrupos.map((grupo) => [
      grupo.id,
      grupo.nombre,
      grupo.tipo,
      grupo.nivel_superior || '-'
    ])

    const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n")
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `grupos_menues_${new Date().toISOString().split("T")[0]}.csv`
    link.click()
    console.log("📊 CSV exportado con éxito")
  }

  return (
    <div className="grupos-container">
      <div className="grupos-search-bar">
        <Search size={20} />
        <input
          type="text"
          placeholder="Buscar por nombre o código..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grupos-actions-group">
        <button className="btn-secondary" onClick={loadGrupos} disabled={loading}>
          <RefreshCw size={18} className={loading ? "spinning" : ""} />
          Actualizar
        </button>
        <button className="btn-primary" onClick={handleCreate}>
          <Plus size={20} />
          Nuevo Grupo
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
        <div className="grupos-error">
          <p>❌ {error}</p>
          <button onClick={loadGrupos} className="btn-retry">
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <div className="grupos-loading">
          <div className="spinner"></div>
          <p>Cargando grupos...</p>
        </div>
      ) : (
        <div className="grupos-table-container">
          <table className="grupos-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th className="text-center">Tipo</th>
                <th>Nivel Superior</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredGrupos.map((grupo) => (
                <tr key={grupo.id}>
                  <td><code className="code-badge">{grupo.id}</code></td>
                  <td>{grupo.nombre}</td>
                  <td className="text-center">
                    <span className="nivel-badge">
                      {grupo.tipo}
                    </span>
                  </td>
                  <td>{grupo.nivel_superior || '-'}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon btn-edit" onClick={() => handleEdit(grupo)} title="Editar">
                        <Edit size={16} />
                      </button>
                      <button className="btn-icon btn-delete" onClick={() => handleDelete(grupo)} title="Eliminar">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredGrupos.length === 0 && !error && (
            <div className="grupos-empty">
              <FolderTree size={48} strokeWidth={1} />
              <p>No se encontraron grupos</p>
              {searchTerm && (
                <button className="btn-link" onClick={() => setSearchTerm("")}>
                  Limpiar búsqueda
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <AddGrupoModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingGrupo(null)
        }}
        onSave={handleSave}
        grupo={editingGrupo}
      />

      <SuccessModal
        isOpen={successModal.isOpen}
        onClose={() => setSuccessModal({ ...successModal, isOpen: false })}
        message={successModal.message}
        type={successModal.type}
      />
    </div>
  )
}

export default GruposMenues