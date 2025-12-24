"use client"
import { useState, useEffect } from "react"
import { Plus, Search, Download, FileText, Printer, Filter } from "lucide-react"
import OptionsTable from "./OptionsTable"
import AddOptionModal from "./Opciones/AddOptionModal"
import { opcionesService } from "./services/opcionesService"
import "./OptionsPurePage.css"

const Options = () => {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingOption, setEditingOption] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [recordsPerPage, setRecordsPerPage] = useState(10)
  const [currentPage, setCurrentPage] = useState(1)

  const [options, setOptions] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadOptions()
  }, [])

  const loadOptions = async () => {
    setLoading(true)
    try {
      const response = await opcionesService.getAll()
      const data = response.data || response
      setOptions(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("Error al cargar opciones:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredData = options.filter(option =>
    option.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    option.url.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalRecords = filteredData.length
  const totalPages = Math.ceil(totalRecords / recordsPerPage)
  const startIndex = (currentPage - 1) * recordsPerPage
  const endIndex = startIndex + recordsPerPage
  const currentData = filteredData.slice(startIndex, endIndex)

  const handleCreate = () => {
    setEditingOption(null)
    setIsModalOpen(true)
  }

  const handleEdit = (option) => {
    setEditingOption(option)
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm("¿Estás seguro de eliminar este registro?")) {
      try {
        await opcionesService.delete(id)
        alert("Opción eliminada exitosamente")
        loadOptions()
      } catch (error) {
        console.error("Error al eliminar:", error)
        alert("Error al eliminar: " + error.message)
      }
    }
  }

  const handleSave = async (formData) => {
    try {
      if (editingOption) {
        await opcionesService.update(editingOption.id, formData)
        alert("Opción actualizada exitosamente")
      } else {
        await opcionesService.create(formData)
        alert("Opción creada exitosamente")
      }
      loadOptions()
      setIsModalOpen(false)
    } catch (error) {
      console.error("Error al guardar:", error)
      alert("Error al guardar: " + error.message)
    }
  }

  return (
    <div className="modern-options-page">
      {/* Header moderno con gradiente */}
      <div className="modern-header">
        <div className="header-content">
          <div className="header-title-section">
            <h1 className="modern-title">Gestión de Opciones</h1>
            <p className="modern-subtitle">Administra los permisos y configuraciones del sistema</p>
          </div>
          <button className="btn-create-modern" onClick={handleCreate}>
            <Plus size={20} strokeWidth={2.5} />
            <span>Nueva Opción</span>
          </button>
        </div>
      </div>

      {/* Barra de herramientas moderna */}
      <div className="toolbar-modern">
        <div className="search-container-modern">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Buscar por nombre o URL..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input-modern"
          />
        </div>

        <div className="toolbar-actions">
          <button className="btn-icon-modern" title="Filtros">
            <Filter size={18} />
          </button>
          <button className="btn-icon-modern" title="Exportar PDF">
            <FileText size={18} />
          </button>
          <button className="btn-icon-modern" title="Exportar Excel">
            <Download size={18} />
          </button>
          <button className="btn-icon-modern" title="Imprimir">
            <Printer size={18} />
          </button>
        </div>
      </div>

      {/* Información y controles */}
      <div className="table-info-bar">
        <div className="info-text">
          Mostrando <strong>{startIndex + 1}</strong> a <strong>{Math.min(endIndex, totalRecords)}</strong> de <strong>{totalRecords}</strong> registros
        </div>
        <div className="records-control">
          <label>Mostrar</label>
          <select
            value={recordsPerPage}
            onChange={(e) => {
              setRecordsPerPage(Number(e.target.value))
              setCurrentPage(1)
            }}
            className="select-modern"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <label>registros</label>
        </div>
      </div>

      {/* Tabla moderna */}
      <OptionsTable 
        data={currentData}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Paginación moderna */}
      <div className="pagination-modern">
        <button
          className="pagination-btn-modern"
          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
        >
          Anterior
        </button>
        
        <div className="pagination-numbers">
          {[...Array(totalPages)].map((_, index) => (
            <button
              key={index + 1}
              className={`pagination-number ${currentPage === index + 1 ? 'active' : ''}`}
              onClick={() => setCurrentPage(index + 1)}
            >
              {index + 1}
            </button>
          ))}
        </div>

        <button
          className="pagination-btn-modern"
          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages}
        >
          Siguiente
        </button>
      </div>

      {/* Modal moderno */}
      <AddOptionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        option={editingOption}
      />
    </div>
  )
}

export default Options