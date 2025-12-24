"use client"

import { useState, useEffect } from "react"
import { FileEdit, Plus, Search, Edit, Trash2, RefreshCw, FileDown, FileSpreadsheet } from "lucide-react"
import AddOptionModal from "./AddOptionModal"
import SuccessModal from "./SuccessModal"
import { opcionesService } from "../services/opcionesService"
import "./Opciones.css"

const Opciones = () => {
  const [opciones, setOpciones] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [error, setError] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingOption, setEditingOption] = useState(null)
  const [successModal, setSuccessModal] = useState({ isOpen: false, message: "", type: "success" })

  useEffect(() => {
    loadOpciones()
  }, [])

  const loadOpciones = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      const baseUrl = 'http://localhost:8000/api'
      
      const response = await fetch(`${baseUrl}/options`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` })
        }
      })
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`)
      }
      
      const data = await response.json()
      setOpciones(data.data || data)
      console.log("✅ Opciones cargadas:", data.data || data)
    } catch (error) {
      console.error("❌ Error cargando opciones:", error)
      setError(error.message || "Error al cargar las opciones")
      setOpciones([])
    } finally {
      setLoading(false)
    }
  }

  const filteredOpciones = opciones.filter(
    (op) =>
      op.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      op.url?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleCreate = () => {
    setEditingOption(null)
    setIsModalOpen(true)
  }

  const handleSave = async (formData) => {
    try {
      if (editingOption) {
        await opcionesService.update(editingOption.id, formData)
        setIsModalOpen(false)
        setEditingOption(null)
        await loadOpciones()
        setSuccessModal({ isOpen: true, message: "La opción ha sido actualizada exitosamente", type: "success" })
      } else {
        await opcionesService.create(formData)
        setIsModalOpen(false)
        await loadOpciones()
        setSuccessModal({ isOpen: true, message: "La opción ha sido creada exitosamente", type: "success" })
      }
    } catch (error) {
      console.error("Error al guardar:", error)
      setSuccessModal({ isOpen: true, message: error.message || "Error al guardar la opción", type: "error" })
    }
  }

  const handleEdit = (opcion) => {
    setEditingOption(opcion)
    setIsModalOpen(true)
  }

  const handleDelete = async (opcion) => {
    if (!confirm(`¿Estás seguro de eliminar la opción "${opcion.nombre}"?`)) {
      return
    }

    try {
      await opcionesService.delete(opcion.id)
      await loadOpciones()
      setSuccessModal({ isOpen: true, message: "La opción ha sido eliminada exitosamente", type: "success" })
    } catch (error) {
      setSuccessModal({ isOpen: true, message: error.message || "Error al eliminar la opción", type: "error" })
    }
  }

  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank')
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Reporte de Opciones</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; padding: 20px; }
          .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); color: white; padding: 20px; margin-bottom: 20px; border-radius: 8px; }
          .header h1 { font-size: 24px; margin-bottom: 8px; }
          .header p { font-size: 12px; opacity: 0.9; }
          table { width: 100%; border-collapse: collapse; font-size: 10px; }
          th { background: #6366f1; color: white; padding: 8px 4px; text-align: center; font-weight: bold; }
          td { border: 1px solid #e5e7eb; padding: 6px 4px; text-align: center; }
          tr:nth-child(even) { background: #f9fafb; }
          .nombre { text-align: left; font-weight: 500; }
          .url { text-align: left; font-family: monospace; }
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
          <h1>Reporte de Opciones del Sistema</h1>
          <p>Generado: ${new Date().toLocaleString('es-ES')} | Total: ${opciones.length} registros</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>URL</th>
              <th>C</th><th>R</th><th>U</th><th>D</th><th>P</th><th>E</th>
              <th>1</th><th>2</th><th>3</th><th>4</th><th>5</th>
              <th>6</th><th>7</th><th>8</th><th>9</th><th>10</th>
            </tr>
          </thead>
          <tbody>
            ${opciones.map(op => `
              <tr>
                <td>${op.id}</td>
                <td class="nombre">${op.nombre}</td>
                <td class="url">${op.url}</td>
                <td>${op.est_create === 1 || op.est_create === '1' ? '✓' : '✗'}</td>
                <td>${op.est_read === 1 || op.est_read === '1' ? '✓' : '✗'}</td>
                <td>${op.est_update === 1 || op.est_update === '1' ? '✓' : '✗'}</td>
                <td>${op.est_delete === 1 || op.est_delete === '1' ? '✓' : '✗'}</td>
                <td>${op.est_print === 1 || op.est_print === '1' ? '✓' : '✗'}</td>
                <td>${op.est_export === 1 || op.est_export === '1' ? '✓' : '✗'}</td>
                <td>${op.est_comod1 === 1 || op.est_comod1 === '1' ? '✓' : '✗'}</td>
                <td>${op.est_comod2 === 1 || op.est_comod2 === '1' ? '✓' : '✗'}</td>
                <td>${op.est_comod3 === 1 || op.est_comod3 === '1' ? '✓' : '✗'}</td>
                <td>${op.est_comod4 === 1 || op.est_comod4 === '1' ? '✓' : '✗'}</td>
                <td>${op.est_comod5 === 1 || op.est_comod5 === '1' ? '✓' : '✗'}</td>
                <td>${op.est_comod6 === 1 || op.est_comod6 === '1' ? '✓' : '✗'}</td>
                <td>${op.est_comod7 === 1 || op.est_comod7 === '1' ? '✓' : '✗'}</td>
                <td>${op.est_comod8 === 1 || op.est_comod8 === '1' ? '✓' : '✗'}</td>
                <td>${op.est_comod9 === 1 || op.est_comod9 === '1' ? '✓' : '✗'}</td>
                <td>${op.est_comod10 === 1 || op.est_comod10 === '1' ? '✓' : '✗'}</td>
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
    const headers = ["Código", "Nombre", "Crear", "Leer", "Actualizar", "Eliminar", "Imprimir", "Exportar", "Comodín 1", "Comodín 2", "Comodín 3", "Comodín 4", "Comodín 5", "Comodín 6", "Comodín 7", "Comodín 8", "Comodín 9", "Comodín 10"]
    
    const rows = filteredOpciones.map((op) => [
      op.url || op.codigo,
      op.nombre,
      op.est_create === "1" ? "Sí" : "No",
      op.est_read === "1" ? "Sí" : "No",
      op.est_update === "1" ? "Sí" : "No",
      op.est_delete === "1" ? "Sí" : "No",
      op.est_print === "1" ? "Sí" : "No",
      op.est_export === "1" ? "Sí" : "No",
      op.est_comod1 === "1" ? "Sí" : "No",
      op.est_comod2 === "1" ? "Sí" : "No",
      op.est_comod3 === "1" ? "Sí" : "No",
      op.est_comod4 === "1" ? "Sí" : "No",
      op.est_comod5 === "1" ? "Sí" : "No",
      op.est_comod6 === "1" ? "Sí" : "No",
      op.est_comod7 === "1" ? "Sí" : "No",
      op.est_comod8 === "1" ? "Sí" : "No",
      op.est_comod9 === "1" ? "Sí" : "No",
      op.est_comod10 === "1" ? "Sí" : "No",
    ])

    const csvContent = [headers, ...rows].map(row => row.join(",")).join("\n")
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `opciones_completas_${new Date().toISOString().split("T")[0]}.csv`
    link.click()
    console.log("📊 CSV exportado con éxito")
  }

  return (
    <div className="opciones-container">
      <div className="opciones-search-bar">
        <Search size={20} />
        <input
          type="text"
          placeholder="Buscar por nombre o código..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="opciones-actions-group">
        <button className="btn-secondary" onClick={loadOpciones} disabled={loading}>
          <RefreshCw size={18} className={loading ? "spinning" : ""} />
          Actualizar
        </button>
        <button className="btn-primary" onClick={handleCreate}>
          <Plus size={20} />
          Nueva Opción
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
        <div className="opciones-error">
          <p>❌ {error}</p>
          <button onClick={loadOpciones} className="btn-retry">
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <div className="opciones-loading">
          <div className="spinner"></div>
          <p>Cargando opciones...</p>
        </div>
      ) : (
        <div className="opciones-table-container">
          <table className="opciones-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th className="text-center">C</th>
                <th className="text-center">R</th>
                <th className="text-center">U</th>
                <th className="text-center">D</th>
                <th className="text-center">P</th>
                <th className="text-center">E</th>
                <th className="text-center">1</th>
                <th className="text-center">2</th>
                <th className="text-center">3</th>
                <th className="text-center">4</th>
                <th className="text-center">5</th>
                <th className="text-center">6</th>
                <th className="text-center">7</th>
                <th className="text-center">8</th>
                <th className="text-center">9</th>
                <th className="text-center">10</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredOpciones.map((opcion) => (
                <tr key={opcion.id}>
                  <td>
                    <code className="code-badge">{opcion.url || opcion.codigo}</code>
                  </td>
                  <td>{opcion.nombre}</td>
                  <td className="text-center">{opcion.est_create === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_read === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_update === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_delete === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_print === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_export === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_comod1 === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_comod2 === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_comod3 === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_comod4 === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_comod5 === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_comod6 === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_comod7 === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_comod8 === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_comod9 === "1" ? "✓" : "✗"}</td>
                  <td className="text-center">{opcion.est_comod10 === "1" ? "✓" : "✗"}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon btn-edit" onClick={() => handleEdit(opcion)} title="Editar">
                        <Edit size={16} />
                      </button>
                      <button className="btn-icon btn-delete" onClick={() => handleDelete(opcion)} title="Eliminar">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOpciones.length === 0 && !error && (
            <div className="opciones-empty">
              <FileEdit size={48} strokeWidth={1} />
              <p>No se encontraron opciones</p>
              {searchTerm && (
                <button className="btn-link" onClick={() => setSearchTerm("")}>
                  Limpiar búsqueda
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <AddOptionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingOption(null)
        }}
        onSave={handleSave}
        option={editingOption}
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

export default Opciones
