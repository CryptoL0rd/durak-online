import { HTMLAttributes, ReactNode, useEffect, useRef } from 'react';
import React from 'react'; // Explicitly import React

interface ModalProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  // ariaLabelledBy can be used to associate a title element with the modal
  ariaLabelledBy?: string;
}

export function Modal({
  children,
  isOpen,
  onClose,
  className = '',
  ariaLabelledBy = 'modal-title', // Default to 'modal-title'
  ...props
}: ModalProps) {
  const modalOverlayRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';

      // Store the previously focused element
      previouslyFocusedElement.current = document.activeElement as HTMLElement;

      // Manage focus on mount: focus the modal overlay
      if (modalOverlayRef.current) {
        modalOverlayRef.current.focus();
      }
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';

      // Return focus to the previously focused element when the modal closes
      if (previouslyFocusedElement.current) {
        previouslyFocusedElement.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={modalOverlayRef}
      className={`modal-overlay ${className}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={ariaLabelledBy}
      tabIndex={-1} // Make the modal overlay focusable for keyboard navigation
      {...props}
    >
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}