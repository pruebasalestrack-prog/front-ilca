import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle, X } from "lucide-react"
import "./SuccessModal.css"

const SuccessModal = ({ isOpen, onClose, message, type = "success" }) => {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        className="success-modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="success-modal-box"
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          transition={{ type: "spring", duration: 0.4 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className={`success-modal-icon ${type}`}>
            <CheckCircle size={48} />
          </div>
          <h3 className="success-modal-title">
            {type === "success" ? "¡Operación Exitosa!" : "Error"}
          </h3>
          <p className="success-modal-message">{message}</p>
          <button className="success-modal-btn" onClick={onClose}>
            Aceptar
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default SuccessModal
