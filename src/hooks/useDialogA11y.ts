import { RefObject, useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/** Returns all enabled focusable elements inside a dialog container in DOM order. */
export function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true'
  );
}

/**
 * Pure helper computing whether Tab/Shift+Tab should wrap focus inside a modal.
 * Returns the index to focus, or null if normal browser tabbing should proceed.
 */
export function getTrappedFocusTargetIndex(
  activeIndex: number,
  total: number,
  shiftKey: boolean
): number | null {
  if (total <= 0) return null;
  if (total === 1) return 0;
  if (shiftKey && activeIndex <= 0) return total - 1;
  if (!shiftKey && activeIndex >= total - 1) return 0;
  return null;
}

interface UseDialogA11yOptions {
  open: boolean;
  onClose: () => void;
  containerRef: RefObject<HTMLElement | null>;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * Accessible dialog & drawer controller:
 * - Closes on Escape key
 * - Moves focus inside when opened
 * - Traps Tab / Shift+Tab inside while open
 * - Restores focus to the triggering element on close
 * - Preserves normal mobile touch scrolling inside the dialog
 */
export function useDialogA11y({
  open,
  onClose,
  containerRef,
  initialFocusRef,
}: UseDialogA11yOptions): void {
  const openerRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body) {
      openerRef.current = active;
    }

    const focusTimer = window.setTimeout(() => {
      const target =
        initialFocusRef?.current ?? getFocusableElements(containerRef.current)[0] ?? containerRef.current;
      target?.focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') return;
      const container = containerRef.current;
      if (!container) return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const currentIndex = focusables.indexOf(document.activeElement as HTMLElement);
      const wrapIndex = getTrappedFocusTargetIndex(currentIndex, focusables.length, event.shiftKey);
      if (wrapIndex !== null) {
        event.preventDefault();
        focusables[wrapIndex]?.focus();
      } else if (currentIndex === -1) {
        event.preventDefault();
        focusables[0]?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      const opener = openerRef.current;
      openerRef.current = null;
      if (opener && opener.isConnected) {
        window.setTimeout(() => opener.focus(), 0);
      }
    };
  }, [open, containerRef, initialFocusRef]);
}
