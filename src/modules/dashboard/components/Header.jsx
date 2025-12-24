"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Bell, User, LogOut, Settings, Database, Check, 
  ChevronDown, Palette, Menu, Home, Lock, Activity
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { useAuth } from "../../../shared/context/AuthContext"
import { useTheme } from "../../../shared/context/ThemeContext"
import { useSessionLock } from "../../session-lock/SessionLockContext"
import { useConnections } from "./header/useConnections"
import { useNotifications } from "./header/notifications/hooks/useNotifications"
import LanguageSelector from "./header/languagedetector/LanguageSelector"
import "./Header.css"

const Header = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { unreadCount, togglePanel } = useNotifications()
  const { lockSession } = useSessionLock()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  
  const { 
    connections, 
    selectedConnection, 
    loading, 
    changeConnection,
    hasConnections 
  } = useConnections()
  
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showDatabaseMenu, setShowDatabaseMenu] = useState(false)
  
  const menuRef = useRef(null)
  const dbMenuRef = useRef(null)

  // Verificar si estamos en el dashboard (ruta exacta o index)
  const isOnDashboard = location.pathname === "/dashboard" || location.pathname === "/dashboard/"

  // 🔍 Debug al montar
  useEffect(() => {
  }, [user, selectedConnection, connections])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowUserMenu(false)
      }
      if (dbMenuRef.current && !dbMenuRef.current.contains(event.target)) {
        setShowDatabaseMenu(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleLogout = useCallback(() => {
    logout()
    navigate("/login", { replace: true })
  }, [logout, navigate])

  const handleDatabaseChange = useCallback(async (connection) => {
    if (loading || connection.status === 'active') {
      return
    }
    const result = await changeConnection(connection)
    
    if (result.success) {
      setShowDatabaseMenu(false)
    } else {
      console.error("❌ Header: Error al cambiar conexión:", result.error)
    }
  }, [loading, changeConnection])

  const handleGoToDashboard = useCallback(() => {
    if (!isOnDashboard) {
      navigate("/dashboard", { replace: true })
    } else {
    }
  }, [isOnDashboard, navigate, location.pathname])

  const handleLockScreen = useCallback(() => {
    lockSession()
  }, [lockSession])

  // Obtener rol del usuario traducido
  const getUserRole = () => {
    return user?.tipo_usuario === "1" ? t('administrator') : t('user')
  }

  return (
    <motion.header
      className={`dashboard-header theme-${theme}`}
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="header-left">
        <motion.button
          className="hamburger-button"
          onClick={onToggleSidebar}
          aria-label={t('toggle_menu')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Menu size={20} />
        </motion.button>
        
        <div className="header-title">
          <h1>{t('dashboard')}</h1>
          {selectedConnection && (
            <p className="database-info">
              <Database size={14} style={{ display: "inline", marginRight: "4px" }} />
              <span>{selectedConnection.name}</span>
            </p>
          )}
        </div>
      </div>

      <div className="header-right">
        {/* 🌐 Selector de idiomas */}
        <LanguageSelector />

        {/* 🏠 Botón Home - Solo habilitado si NO estamos en dashboard */}
        <motion.button
          className={`icon-button home-button ${isOnDashboard ? "active" : ""}`}
          onClick={handleGoToDashboard}
          aria-label={t('go_to_dashboard')}
          whileHover={{ scale: isOnDashboard ? 1 : 1.05 }}
          whileTap={{ scale: 0.95 }}
          title={isOnDashboard ? t('already_on_dashboard') : t('go_to_dashboard')}
          disabled={isOnDashboard}
        >
          <Home size={20} />
        </motion.button>

        {/* 🔒 Botón de bloqueo manual */}
        <motion.button
          className="icon-button lock-button"
          onClick={handleLockScreen}
          aria-label={t('lock_screen')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title={t('lock_screen')}
        >
          <Lock size={20} />
        </motion.button>

        {/* 🎨 Botón de tema */}
        <motion.button
          className="icon-button theme-button"
          onClick={toggleTheme}
          aria-label={t('change_theme')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title={theme === "green" ? t('change_to_light') : t('change_to_green')}
        >
          <Palette size={20} />
        </motion.button>

        {/* 🗄️ Selector de base de datos */}
        <div className="database-selector-container" ref={dbMenuRef}>
          <motion.button
            className="icon-button database-button"
            onClick={() => setShowDatabaseMenu(!showDatabaseMenu)}
            aria-label={t('select_database')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={loading || !hasConnections}
          >
            <Database size={20} />
            <ChevronDown size={16} className="chevron-icon" />
          </motion.button>

          <AnimatePresence>
            {showDatabaseMenu && (
              <motion.div
                className="database-dropdown"
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <div className="dropdown-header-title">
                  <Database size={18} />
                  <span>{t('available_connections')} ({connections.length})</span>
                </div>
                <div className="dropdown-divider" />
                
                <div className="database-list">
                  {!hasConnections ? (
                    <div className="no-connections">
                      <Activity size={24} style={{ opacity: 0.5 }} />
                      <p>{t('no_connections')}</p>
                    </div>
                  ) : (
                    connections.map((db) => (
                      <motion.button
                        key={db.id}
                        className={`database-item ${db.status === 'active' ? "active" : ""}`}
                        onClick={() => handleDatabaseChange(db)}
                        whileHover={{ x: 4 }}
                        transition={{ duration: 0.2 }}
                        disabled={loading || db.status === 'active'}
                      >
                        <div className="database-item-content">
                          <div className="database-item-header">
                            <span className="database-name">{db.name}</span>
                            {db.status === 'active' && (
                              <motion.div 
                                initial={{ scale: 0 }} 
                                animate={{ scale: 1 }} 
                                className="check-icon"
                              >
                                <Check size={16} />
                              </motion.div>
                            )}
                          </div>
                          <span className="database-description">{db.description}</span>
                          <span className="database-connection-id">{db.connection}</span>
                        </div>
                        <div className={`database-status ${db.status}`}>
                          <span className="status-dot"></span>
                          {db.status === "active" ? t('active') : t('inactive')}
                        </div>
                      </motion.button>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 🔔 Notificaciones */}
        <motion.button
          className="icon-button"
          aria-label={t('notifications')}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={togglePanel}
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="notification-badge">{unreadCount}</span>
          )}
        </motion.button>

        {/* 👤 Menú de usuario */}
        <div className="user-menu-container" ref={menuRef}>
          <motion.button
            className="user-button"
            onClick={() => setShowUserMenu(!showUserMenu)}
            aria-label={t('user_menu')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'default'}`}
              alt={user?.name || t('user')}
              className="user-avatar"
            />
            <div className="user-info">
              <span className="user-name">{user?.name || user?.email || t('user')}</span>
              <span className="user-role">{getUserRole()}</span>
            </div>
          </motion.button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                className="user-dropdown"
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
              >
                <div className="dropdown-header">
                  <img
                    src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'default'}`}
                    alt={user?.name || t('user')}
                  />
                  <div>
                    <p className="dropdown-name">{user?.name || user?.email || t('user')}</p>
                    <p className="dropdown-email">{user?.email || "email@example.com"}</p>
                  </div>
                </div>

                <div className="dropdown-divider" />

                <button className="dropdown-item">
                  <User size={18} />
                  <span>{t('my_profile')}</span>
                </button>

                <button className="dropdown-item">
                  <Settings size={18} />
                  <span>{t('settings')}</span>
                </button>

                <div className="dropdown-divider" />

                <button className="dropdown-item logout" onClick={handleLogout}>
                  <LogOut size={18} />
                  <span>{t('logout')}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.header>
  )
}

export default Header