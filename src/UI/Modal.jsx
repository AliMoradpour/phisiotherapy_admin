import { createPortal } from "react-dom";
import { useEffect, useRef } from "react";
import { useOutsideClick } from "../hooks/useOutSideClick";

// Modal Component
const Modal = ({
  open,
  onClose,
  title,
  children,
  description = "",
  size = "md",
  showCloseButton = true,
  closeOnOverlayClick = true,
}) => {
  const ref = closeOnOverlayClick ? useOutsideClick(onClose) : useRef(null);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [open]);

  // Size variants
  const sizeClasses = {
    sm: "md:max-w-sm",
    md: "md:max-w-lg",
    lg: "md:max-w-2xl",
    xl: "md:max-w-4xl",
    full: "md:max-w-6xl",
  };

  if (!open) return null;

  return createPortal(
    <div className="backdrop-blur-sm fixed top-0 left-0 w-full h-screen bg-black/40 z-50 flex items-center justify-center">
      <div
        ref={ref}
        className={`
          relative bg-white rounded-lg shadow-2xl transition-all duration-300 ease-out
          w-full ${sizeClasses[size]} max-h-[90vh] overflow-hidden
          animate-in fade-in-0 zoom-in-95 duration-300
        `}>
        {/* Header */}
        {(title || description || showCloseButton) && (
          <div className="flex items-start justify-between p-6 pb-4">
            <div className="flex-1">
              {title && <h2 className="text-gray-900 font-bold text-lg leading-6">{title}</h2>}
            </div>
            {showCloseButton && (
              <button
                onClick={onClose}
                className="ml-4 text-gray-400 hover:text-gray-600 transition-colors duration-200 p-1 rounded-lg cursor-pointer hover:bg-gray-100"
                aria-label="Close modal">
                <svg width="20" height="20" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M13.373 21.6272L21.6272 13.373"
                    stroke="#292D32"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M21.6272 21.6272L13.373 13.373"
                    stroke="#292D32"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M13.1248 32.0837H21.8748C29.1665 32.0837 32.0832 29.167 32.0832 21.8753V13.1253C32.0832 5.83366 29.1665 2.91699 21.8748 2.91699H13.1248C5.83317 2.91699 2.9165 5.83366 2.9165 13.1253V21.8753C2.9165 29.167 5.83317 32.0837 13.1248 32.0837Z"
                    stroke="#292D32"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>
        )}

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-8rem)]">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
