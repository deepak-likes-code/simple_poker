import { useEffect, useState } from 'react'
import { Toast as ToastType } from '../../types/frontend.types'

interface ToastProps {
  toast: ToastType
  onClose: () => void
}

export default function Toast({ toast, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(true)
    
    const timer = setTimeout(() => {
      setIsVisible(false)
      setTimeout(onClose, 300) // Wait for fade out animation
    }, toast.duration || 5000)

    return () => clearTimeout(timer)
  }, [toast.duration, onClose])

  const getToastStyles = () => {
    const baseStyles = "transform transition-all duration-300 ease-in-out mb-2 p-4 rounded-lg shadow-lg max-w-sm"
    
    const typeStyles = {
      success: "bg-green-500 text-white",
      error: "bg-red-500 text-white", 
      warning: "bg-yellow-500 text-white",
      info: "bg-blue-500 text-white"
    }

    const visibilityStyles = isVisible 
      ? "translate-x-0 opacity-100" 
      : "translate-x-full opacity-0"

    return `${baseStyles} ${typeStyles[toast.type]} ${visibilityStyles}`
  }

  const getIcon = () => {
    switch (toast.type) {
      case 'success': return '✓'
      case 'error': return '✕'
      case 'warning': return '⚠'
      case 'info': return 'ℹ'
      default: return ''
    }
  }

  return (
    <div className={getToastStyles()}>
      <div className="flex items-start">
        <span className="mr-3 text-lg">{getIcon()}</span>
        <div className="flex-1">
          <div className="font-semibold">{toast.title}</div>
          {toast.message && (
            <div className="text-sm opacity-90 mt-1">{toast.message}</div>
          )}
        </div>
        <button
          onClick={() => {
            setIsVisible(false)
            setTimeout(onClose, 300)
          }}
          className="ml-3 text-white hover:text-gray-200 focus:outline-none"
        >
          ×
        </button>
      </div>
    </div>
  )
}