"use client"

import { useState, useEffect } from "react"
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Printer,
  MoreVertical,
  CheckCircle,
  XCircle,
  RefreshCw,
  FileDown,
  FileSpreadsheet,
} from "lucide-react"
import jsPDF from "jspdf"
import "jspdf-autotable"
import * as XLSX from "xlsx"
import { opcionesService } from "../services/opcionesService"
import AddOptionModal from "./AddOptionModal"
import SuccessModal from "./SuccessModal"
import "../styles/OptionsManager.css"

const OptionsManager = () => {
  const [options, setOptions] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [recordsPerPage, setRecordsPerPage] = useState(5)
  const [currentPage, setCurrentPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editingOption, setEditingOption] = useState(null)
  const [dropdownOpen, setDropdownOpen] = useState(null)
  const [successModal, setSuccessModal] = useState({ isOpen: false, message: "", type: "success" })

  // Sample data
  const sampleData = [
    {
      id: 1,
      nombre: "Dashboard Principal",
      url: "DASH_001",
      est_create: 1,
      est_read: 1,
      est_update: 1,
      est_delete: 0,
      est_print: 1,
      est_export: 1,
      est_comod1: 1,
      est_comod2: 0,
      est_comod3: 1,
      est_comod4: 0,
      est_comod5: 1,
      est_comod6: 0,
      est_comod7: 1,
      est_comod8: 0,
      est_comod9: 1,
      est_comod10: 0,
      created_at: "2024-01-15T10:30:00",
      updated_at: "2024-01-20T15:45:00",
    },
    {
      id: 2,
      nombre: "Gestión de Usuarios",
      url: "USER_001",
      est_create: 1,
      est_read: 1,
      est_update: 1,
      est_delete: 1,
      est_print: 0,
      est_export: 1,
      est_comod1: 0,
      est_comod2: 1,
      est_comod3: 0,
      est_comod4: 1,
      est_comod5: 0,
      est_comod6: 1,
      est_comod7: 0,
      est_comod8: 1,
      est_comod9: 0,
      est_comod10: 1,
      created_at: "2024-01-10T08:20:00",
      updated_at: "2024-01-18T12:30:00",
    },
  ]

  const loadOptions = async () => {
    setLoading(true)
    try {
      const response = await opcionesService.getAll()
      const data = response.data || response
      setOptions(Array.isArray(data) ? data : [])
      console.log("✅ Opciones cargadas:", data.length)
    } catch (error) {
      console.error("❌ Error al cargar opciones:", error)
      setOptions(sampleData) // Fallback a datos de ejemplo
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOptions()
  }, [])

  useEffect(() => {
    const handleClickOutside = () => setDropdownOpen(null)
    document.addEventListener("click", handleClickOutside)
    return () => document.removeEventListener("click", handleClickOutside)
  }, [])

  const filteredOptions = options.filter(
    (option) =>
      option.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      option.url.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const totalRecords = filteredOptions.length
  const totalPages = Math.ceil(totalRecords / recordsPerPage)
  const startIndex = (currentPage - 1) * recordsPerPage
  const endIndex = startIndex + recordsPerPage
  const currentData = filteredOptions.slice(startIndex, endIndex)

  const handleCreate = async (formData) => {
    try {
      await opcionesService.create(formData)
      console.log("✅ Opción creada exitosamente")
      setShowModal(false)
      await loadOptions()
      setSuccessModal({ isOpen: true, message: "La opción ha sido creada exitosamente", type: "success" })
    } catch (error) {
      console.error("❌ Error al crear opción:", error)
      setSuccessModal({ isOpen: true, message: error.message || "Error al crear la opción", type: "error" })
    }
  }

  const handleUpdate = async (id, formData) => {
    try {
      await opcionesService.update(id, formData)
      console.log("✅ Opción actualizada exitosamente")
      setShowModal(false)
      setEditingOption(null)
      await loadOptions()
      setSuccessModal({ isOpen: true, message: "La opción ha sido actualizada exitosamente", type: "success" })
    } catch (error) {
      console.error("❌ Error al actualizar opción:", error)
      setSuccessModal({ isOpen: true, message: error.message || "Error al actualizar la opción", type: "error" })
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("¿Estás seguro de eliminar esta opción?")) return

    try {
      await opcionesService.delete(id)
      console.log("✅ Opción eliminada exitosamente")
      await loadOptions()
      setSuccessModal({ isOpen: true, message: "La opción ha sido eliminada exitosamente", type: "success" })
    } catch (error) {
      console.error("❌ Error al eliminar opción:", error)
      setSuccessModal({ isOpen: true, message: error.message || "Error al eliminar la opción", type: "error" })
    }
  }

  const handleExportPDF = () => {
    const doc = new jsPDF("l", "mm", "a4")

    // Modern header
    doc.setFillColor(99, 102, 241)
    doc.rect(0, 0, 297, 25, "F")
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(18)
    doc.setFont(undefined, "bold")
    doc.text("Sistema de Gestión de Opciones", 14, 16)

    doc.setFontSize(10)
    doc.text(`Generado: ${new Date().toLocaleString("es-ES")}`, 14, 21)

    const tableData = filteredOptions.map((op) => [
      op.id,
      op.nombre,
      op.url,
      op.est_create === 1 ? "✓" : "✗",
      op.est_read === 1 ? "✓" : "✗",
      op.est_update === 1 ? "✓" : "✗",
      op.est_delete === 1 ? "✓" : "✗",
      op.est_print === 1 ? "✓" : "✗",
      op.est_export === 1 ? "✓" : "✗",
    ])

    doc.autoTable({
      startY: 30,
      head: [["ID", "Nombre", "URL", "C", "R", "U", "D", "P", "E"]],
      body: tableData,
      theme: "grid",
      headStyles: {
        fillColor: [99, 102, 241],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 10,
      },
      styles: {
        fontSize: 9,
        cellPadding: 4,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
    })

    const pageCount = doc.internal.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(100)
      doc.text(
        `Página ${i} de ${pageCount}`,
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: "center" },
      )
    }

    doc.save(`opciones_sistema_${new Date().toISOString().split("T")[0]}.pdf`)
    console.log("📄 PDF exportado")
  }

  const handleExportExcel = () => {
    const excelData = filteredOptions.map((op) => ({
      ID: op.id,
      Nombre: op.nombre,
      URL: op.url,
      Crear: op.est_create === 1 ? "Sí" : "No",
      Leer: op.est_read === 1 ? "Sí" : "No",
      Actualizar: op.est_update === 1 ? "Sí" : "No",
      Eliminar: op.est_delete === 1 ? "Sí" : "No",
      Imprimir: op.est_print === 1 ? "Sí" : "No",
      Exportar: op.est_export === 1 ? "Sí" : "No",
      "Comodín 1": op.est_comod1 === 1 ? "Sí" : "No",
      "Comodín 2": op.est_comod2 === 1 ? "Sí" : "No",
      "Comodín 3": op.est_comod3 === 1 ? "Sí" : "No",
      "Comodín 4": op.est_comod4 === 1 ? "Sí" : "No",
      "Comodín 5": op.est_comod5 === 1 ? "Sí" : "No",
      "Comodín 6": op.est_comod6 === 1 ? "Sí" : "No",
      "Comodín 7": op.est_comod7 === 1 ? "Sí" : "No",
      "Comodín 8": op.est_comod8 === 1 ? "Sí" : "No",
      "Comodín 9": op.est_comod9 === 1 ? "Sí" : "No",
      "Comodín 10": op.est_comod10 === 1 ? "Sí" : "No",
      Creado: op.created_at ? new Date(op.created_at).toLocaleString("es-ES") : "-",
      Actualizado: op.updated_at ? new Date(op.updated_at).toLocaleString("es-ES") : "-",
    }))

    const ws = XLSX.utils.json_to_sheet(excelData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Opciones del Sistema")

    ws["!cols"] = [{ wch: 8 }, { wch: 30 }, { wch: 18 }, ...Array(16).fill({ wch: 10 }), { wch: 20 }, { wch: 20 }]

    XLSX.writeFile(wb, `opciones_sistema_${new Date().toISOString().split("T")[0]}.xlsx`)
    console.log("📊 Excel exportado")
  }

  const handlePrint = () => {
    window.print()
  }

  const renderPermissionIcon = (value) => {
    const numValue = Number.parseInt(value) || 0
    return numValue === 1 ? (
      <CheckCircle size={16} className="text-green-500" />
    ) : (
      <XCircle size={16} className="text-red-500" />
    )
  }

  const ActionDropdown = ({ option, index }) => (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation()
          setDropdownOpen(dropdownOpen === index ? null : index)
        }}
        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
      >
        <MoreVertical size={16} />
      </button>

      {dropdownOpen === index && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border">
          <div className="py-1">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setEditingOption(option)
                setShowModal(true)
                setDropdownOpen(null)
              }}
              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
            >
              <Edit2 size={14} className="mr-2" />
              Editar
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                handleDelete(option.id)
                setDropdownOpen(null)
              }}
              className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100 w-full text-left"
            >
              <Trash2 size={14} className="mr-2" />
              Eliminar
            </button>
          </div>
        </div>
      )}
    </div>
  )

  return (
    <div className="options-manager">
      <div className="header-section">
        <div className="header-content">
          <div>
            <h1 className="page-title">Gestión de Opciones del Sistema</h1>
            <p className="page-subtitle">
              Administra las opciones y permisos del sistema - Total: {options.length} opciones
            </p>
          </div>
          <button onClick={() => {
            setEditingOption(null)
            setShowModal(true)
          }} className="btn-primary">
            <Plus size={20} />
            Nueva Opción
          </button>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-container">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Buscar por nombre o URL..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
            className="search-input"
          />
        </div>

        <div className="toolbar-actions">
          <button onClick={loadOptions} className="btn-icon" title="Actualizar">
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
          <button onClick={handleExportPDF} className="btn-icon" title="Exportar PDF" style={{ color: "#ef4444" }}>
            <FileDown size={18} />
          </button>
          <button onClick={handleExportExcel} className="btn-icon" title="Exportar Excel" style={{ color: "#10b981" }}>
            <FileSpreadsheet size={18} />
          </button>
          <button onClick={handlePrint} className="btn-icon" title="Imprimir">
            <Printer size={18} />
          </button>
        </div>
      </div>

      <div className="table-controls">
        <div className="info-text">
          Mostrando {startIndex + 1} a {Math.min(endIndex, totalRecords)} de {totalRecords} registros
        </div>
        <div className="records-control">
          <label>Mostrar</label>
          <select
            value={recordsPerPage}
            onChange={(e) => {
              setRecordsPerPage(Number(e.target.value))
              setCurrentPage(1)
            }}
            className="records-select"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={30}>30</option>
            <option value={40}>40</option>
            <option value={50}>50</option>
          </select>
          <label>registros</label>
        </div>
      </div>

      <div className="table-container">
        {loading ? (
          <div className="loading-state">
            <RefreshCw className="animate-spin" size={24} />
            <span>Cargando opciones...</span>
          </div>
        ) : (
          <table className="options-table">
            <thead>
              <tr>
                <th>Acciones</th>
                <th>ID</th>
                <th>Nombre</th>
                <th>URL</th>
                <th title="Crear">C</th>
                <th title="Leer">R</th>
                <th title="Actualizar">U</th>
                <th title="Eliminar">D</th>
                <th title="Imprimir">P</th>
                <th title="Exportar">E</th>
                <th>1</th>
                <th>2</th>
                <th>3</th>
                <th>4</th>
                <th>5</th>
                <th>6</th>
                <th>7</th>
                <th>8</th>
                <th>9</th>
                <th>10</th>
                <th>Creado</th>
                <th>Actualizado</th>
              </tr>
            </thead>
            <tbody>
              {currentData.length === 0 ? (
                <tr>
                  <td colSpan="22" className="no-data">
                    {searchTerm
                      ? `No se encontraron opciones que coincidan con "${searchTerm}"`
                      : "No hay opciones disponibles"}
                  </td>
                </tr>
              ) : (
                currentData.map((option, index) => (
                  <tr key={option.id}>
                    <td>
                      <ActionDropdown option={option} index={index} />
                    </td>
                    <td className="font-medium">{option.id}</td>
                    <td className="font-medium">{option.nombre}</td>
                    <td>
                      <span className="url-badge">{option.url}</span>
                    </td>
                    <td className="text-center">{renderPermissionIcon(option.est_create)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_read)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_update)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_delete)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_print)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_export)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_comod1)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_comod2)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_comod3)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_comod4)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_comod5)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_comod6)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_comod7)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_comod8)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_comod9)}</td>
                    <td className="text-center">{renderPermissionIcon(option.est_comod10)}</td>
                    <td className="text-xs text-gray-500">
                      {option.created_at ? new Date(option.created_at).toLocaleDateString() : "-"}
                    </td>
                    <td className="text-xs text-gray-500">
                      {option.updated_at ? new Date(option.updated_at).toLocaleDateString() : "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            Anterior
          </button>

          <div className="pagination-numbers">
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index + 1}
                onClick={() => setCurrentPage(index + 1)}
                className={`pagination-number ${currentPage === index + 1 ? "active" : ""}`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Siguiente
          </button>
        </div>
      )}

      {showModal && (
        <AddOptionModal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false)
            setEditingOption(null)
          }}
          option={editingOption}
          onSave={editingOption ? (data) => handleUpdate(editingOption.id, data) : handleCreate}
        />
      )}

      <SuccessModal
        isOpen={successModal.isOpen}
        onClose={() => setSuccessModal({ ...successModal, isOpen: false })}
        message={successModal.message}
        type={successModal.type}
      />
    </div>
  )
}

export default OptionsManager
