/**
 * Disclosure.tsx
 *
 * A fully accessible Disclosure (Accordion) component following the WAI-ARIA
 * Authoring Practices for the Disclosure pattern.
 *
 * WAI-ARIA reference:
 *   https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
 *
 * Each item consists of:
 *   1. A <button> — the toggle trigger
 *   2. A content panel — shown/hidden based on expanded state
 *
 * Keyboard support (handled natively by <button>):
 *   Enter  — toggle the disclosure
 *   Space  — toggle the disclosure
 *
 * ARIA:
 *   aria-expanded  — "true" when panel is visible, "false" when hidden
 *   aria-controls  — links the button to the id of its controlled panel
 *
 * The panel uses the HTML `hidden` attribute when collapsed so it is
 * completely removed from the accessibility tree and cannot receive focus.
 */

import React, { useState, useCallback } from 'react';
import './Disclosure.css';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DisclosureItem {
  /** Unique identifier — used to build aria-controls / panel IDs */
  id: string;
  /** Text shown on the toggle button */
  question: string;
  /** Content rendered inside the collapsible panel */
  answer: React.ReactNode;
}

export interface DisclosureProps {
  /** Array of disclosure items to render */
  items: DisclosureItem[];
  /**
   * When true, only one item can be expanded at a time (classic accordion).
   * When false (default), multiple items can be open simultaneously.
   */
  singleExpand?: boolean;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const Disclosure: React.FC<DisclosureProps> = ({
  items,
  singleExpand = false,
}) => {
  /**
   * Track which item IDs are currently expanded.
   * Using a Set for O(1) lookups.
   */
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggle = useCallback(
    (id: string) => {
      setExpandedIds((prev) => {
        const next = new Set(prev);

        if (next.has(id)) {
          // Currently expanded → collapse it
          next.delete(id);
        } else {
          // Currently collapsed → expand it
          if (singleExpand) {
            // Close everything else first
            next.clear();
          }
          next.add(id);
        }

        return next;
      });
    },
    [singleExpand]
  );

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <div className="disclosure-root">
      {items.map((item) => {
        const isExpanded = expandedIds.has(item.id);
        const panelId = `disclosure-panel-${item.id}`;
        const btnId = `disclosure-btn-${item.id}`;

        return (
          <div key={item.id} className="disclosure-item">
            {/*
              <button> gives us keyboard support (Enter / Space) for free.
              aria-expanded   — reflects open/closed state to AT
              aria-controls   — links button to the panel it controls
              id              — referenced by aria-labelledby if needed
            */}
            <button
              type="button"
              id={btnId}
              className="disclosure-btn"
              aria-expanded={isExpanded}
              aria-controls={panelId}
              onClick={() => toggle(item.id)}
            >
              <span>{item.question}</span>

              {/* Visual chevron indicator — aria-hidden so AT ignores it */}
              <span className="disclosure-chevron" aria-hidden="true">
                ▼
              </span>
            </button>

            {/*
              When isExpanded is false we render with the `hidden` attribute.
              `hidden` removes the element from the accessibility tree entirely
              and ensures it cannot receive keyboard focus.
              The panel remains mounted so React doesn't need to re-create it.
            */}
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className="disclosure-panel"
              hidden={!isExpanded}
            >
              {/* Divider line between button and content */}
              <div className="disclosure-divider" aria-hidden="true" />
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Disclosure;
