/**
 * Tabs.tsx
 *
 * A fully accessible Tabs component following the WAI-ARIA Authoring Practices
 * for the Tabs pattern with automatic activation (focus follows selection).
 *
 * WAI-ARIA reference:
 *   https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
 *
 * Keyboard support:
 *   Left Arrow   — move focus to the previous tab (wraps)
 *   Right Arrow  — move focus to the next tab (wraps)
 *   Home         — move focus to the first tab
 *   End          — move focus to the last tab
 *   Tab          — move focus into the active tab panel
 *
 * ARIA:
 *   role="tablist"   — on the tab container
 *   role="tab"       — on each tab button
 *   role="tabpanel"  — on each panel
 *   aria-selected    — "true" on the active tab
 *   aria-controls    — links tab to its panel id
 *   aria-labelledby  — links panel back to its tab id
 *
 * Roving tabindex:
 *   Only the currently active tab has tabIndex={0}.
 *   All other tabs have tabIndex={-1}.
 *   This means Tab skips over inactive tabs — you use arrow keys to switch tabs,
 *   and Tab to move INTO the panel.
 */

import React, {
  useState,
  useRef,
  useCallback,
  type KeyboardEvent,
} from 'react';
import './Tabs.css';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Tab {
  /** Unique identifier — used for aria-controls / aria-labelledby IDs */
  id: string;
  /** Human-readable label shown on the tab button */
  label: string;
  /** Content rendered inside the tab panel */
  content: React.ReactNode;
}

export interface TabsProps {
  /** Array of tab definitions */
  tabs: Tab[];
  /** Optional controlled active tab id */
  defaultActiveId?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const Tabs: React.FC<TabsProps> = ({ tabs, defaultActiveId }) => {
  const [activeId, setActiveId] = useState<string>(
    defaultActiveId ?? tabs[0]?.id ?? ''
  );

  /**
   * Array of refs for each tab button — required for programmatic focus
   * when navigating with arrow keys (roving tabindex pattern).
   */
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // -------------------------------------------------------------------------
  // Keyboard navigation
  // -------------------------------------------------------------------------
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex: number | null = null;

      switch (e.key) {
        case 'ArrowLeft':
          // Wrap from first tab to last
          nextIndex = index === 0 ? tabs.length - 1 : index - 1;
          break;
        case 'ArrowRight':
          // Wrap from last tab to first
          nextIndex = index === tabs.length - 1 ? 0 : index + 1;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = tabs.length - 1;
          break;
        default:
          return; // Let other keys propagate normally
      }

      e.preventDefault();

      // Update active tab AND move focus (automatic activation)
      setActiveId(tabs[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    },
    [tabs]
  );

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <div className="tabs-root">
      {/*
        role="tablist" — container for all tab buttons
        aria-label      — describes the purpose of the tablist
      */}
      <div
        role="tablist"
        aria-label="Content sections"
        className="tabs-list"
      >
        {tabs.map((tab, i) => {
          const isSelected = tab.id === activeId;

          return (
            /*
              role="tab"                    — identifies this as a tab trigger
              aria-selected                 — "true" only on the active tab
              aria-controls                 — id of the panel this tab controls
              tabIndex                      — roving: 0 on active, -1 on others
              id                            — referenced by aria-labelledby on the panel
            */
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              className="tab-btn"
              onClick={() => setActiveId(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, i)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab panels — only the active one is rendered (not just hidden) */}
      {tabs.map((tab) => {
        const isSelected = tab.id === activeId;
        if (!isSelected) return null;

        return (
          /*
            role="tabpanel"      — identifies this as the content panel
            aria-labelledby      — links panel back to its controlling tab
            tabIndex={0}         — makes the panel itself focusable via Tab
            id                   — referenced by aria-controls on the tab
          */
          <div
            key={tab.id}
            role="tabpanel"
            id={`panel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            tabIndex={0}
            className="tab-panel"
          >
            {tab.content}
          </div>
        );
      })}
    </div>
  );
};

export default Tabs;
