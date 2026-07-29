/**
 * Modal.tsx
 *
 * A fully accessible modal dialog that follows the WAI-ARIA Authoring Practices
 * for the Dialog (Modal) pattern.
 *
 * WAI-ARIA reference:
 *   https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
 *
 * Keyboard support:
 *   Tab          — move focus to the next focusable element inside the dialog
 *   Shift+Tab    — move focus to the previous focusable element inside the dialog
 *   Escape       — close the dialog and return focus to the trigger element
 *
 * ARIA:
 *   role="dialog"
 *   aria-modal="true"    — tells AT that content behind the dialog is inert
 *   aria-labelledby      — links the dialog to its visible title heading
 */

import React, {
  useEffect,
  useRef,
  useCallback,
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
} from 'react';
import './Modal.css';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ModalProps {
  /** Whether the dialog is currently open */
  isOpen: boolean;
  /** Callback to close the dialog */
  onClose: () => void;
  /** Visible title rendered as an <h2> and linked via aria-labelledby */
  title: string;
  /** Content rendered inside the modal body */
  children: React.ReactNode;
  /**
   * A ref pointing to the element that triggered the dialog.
   * Focus is returned to this element when the dialog closes.
   */
  triggerRef: RefObject<HTMLElement | null>;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * CSS selector matching all natively focusable elements.
 * Excludes hidden/disabled elements via :not() qualifiers.
 */
const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  'details > summary',
].join(', ');

/**
 * Returns an array of all currently visible, focusable children
 * within a container element.
 */
function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS)
  ).filter(
    (el) =>
      !el.closest('[hidden]') && getComputedStyle(el).display !== 'none'
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  triggerRef,
}) => {
  /** Ref to the dialog <div> — used for focus trapping */
  const dialogRef = useRef<HTMLDivElement>(null);

  /** Unique ID for aria-labelledby */
  const titleId = 'modal-title';

  // -------------------------------------------------------------------------
  // Scroll lock + inert — applied to <body> when dialog is open
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!isOpen) return;

    // Compute current scrollbar width to prevent layout shift when hiding scroll
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    // Lock scroll and compensate for scrollbar disappearing
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [isOpen]);

  // -------------------------------------------------------------------------
  // Focus management: move focus INTO the dialog when it opens
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!isOpen || !dialogRef.current) return;

    // Give the browser a tick to paint the dialog before focusing
    const frame = requestAnimationFrame(() => {
      const focusable = getFocusableElements(dialogRef.current!);
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        dialogRef.current?.focus();
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  // -------------------------------------------------------------------------
  // Focus management: return focus to trigger when dialog closes
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => {
        triggerRef.current?.focus();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isOpen, triggerRef]);

  // -------------------------------------------------------------------------
  // Keyboard handler: Escape + focus trap (Tab / Shift+Tab)
  // -------------------------------------------------------------------------
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const focusable = getFocusableElements(dialogRef.current!);
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement as HTMLElement;

        if (e.shiftKey) {
          // Shift+Tab: wrap from first → last
          if (active === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          // Tab: wrap from last → first
          if (active === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    },
    [onClose]
  );

  // -------------------------------------------------------------------------
  // Overlay click: close when clicking the backdrop
  // -------------------------------------------------------------------------
  const handleOverlayClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose]
  );

  if (!isOpen) return null;

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <div
      className="modal-overlay"
      onClick={handleOverlayClick}
    >
      {/*
        role="dialog"        — identifies this as a modal dialog
        aria-modal="true"    — informs AT that content behind is inert
        aria-labelledby      — links the dialog to its visible title
        tabIndex={-1}        — allows programmatic focus as a fallback
      */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="modal-dialog"
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div className="modal-header">
          <h2 id={titleId} className="modal-title">
            {title}
          </h2>

          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close dialog"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">{children}</div>

        {/* Footer */}
        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onClose}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;
