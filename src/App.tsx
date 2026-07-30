/**
 * App.tsx
 *
 * Root application component. Renders three accessible component demos:
 *   1. Modal Dialog
 *   2. Tabs
 *   3. Disclosure (Accordion)
 *
 * All three components are fully keyboard accessible with no mouse required.
 *
 * Accessibility notes:
 *   - When the Modal is open, the `inert` attribute is applied to the <header>
 *     and <main> elements so background content is completely removed from the
 *     keyboard Tab order and the accessibility tree (WAI-ARIA requirement).
 *   - React 19 supports the `inert` attribute natively as a boolean prop.
 */

import React, { useState, useRef } from 'react';
import { Modal } from './components/Modal';
import { Tabs, type Tab } from './components/Tabs';
import { Disclosure, type DisclosureItem } from './components/Disclosure';

// ---------------------------------------------------------------------------
// Tabs data
// ---------------------------------------------------------------------------

const TABS: Tab[] = [
  {
    id: 'overview',
    label: 'Overview',
    content: (
      <>
        <h3>Project Overview</h3>
        <p>
          This accessibility playground demonstrates three production-ready,
          WAI-ARIA-compliant interactive components built entirely from scratch —
          no component libraries used. Each component satisfies the ARIA
          Authoring Practices guide and is fully operable by keyboard alone.
        </p>
        <p style={{ marginTop: '0.75rem' }}>
          Use the Tab, Arrow, Escape, Enter and Space keys to interact with
          every element on this page without touching a mouse.
        </p>
      </>
    ),
  },
  {
    id: 'features',
    label: 'Features',
    content: (
      <>
        <h3>Key Features</h3>
        <ul className="feature-list">
          <li>Focus trap inside Modal — Tab / Shift+Tab cycle within dialog</li>
          <li>Focus returns to trigger button when Modal closes</li>
          <li>Roving tabindex on Tabs — Arrow keys change active tab</li>
          <li>Disclosure hides panels with the HTML hidden attribute</li>
          <li>All ARIA roles, states and properties correctly applied</li>
          <li>High-contrast :focus-visible indicators on every element</li>
          <li>Responsive layout — works on mobile, tablet and desktop</li>
          <li>Zero external component libraries for the core components</li>
        </ul>
      </>
    ),
  },
  {
    id: 'contact',
    label: 'Contact',
    content: (
      <>
        <h3>Get in Touch</h3>
        <div className="contact-info">
          <div className="contact-row">
            <span className="contact-icon" aria-hidden="true">✉</span>
            <span>hello@a11y-playground.dev</span>
          </div>
          <div className="contact-row">
            <span className="contact-icon" aria-hidden="true">🐙</span>
            <span>github.com/a11y-playground</span>
          </div>
          <div className="contact-row">
            <span className="contact-icon" aria-hidden="true">📖</span>
            <span>WAI-ARIA Authoring Practices Guide</span>
          </div>
          <div className="contact-row">
            <span className="contact-icon" aria-hidden="true">⌨</span>
            <span>Keyboard first — mouse optional</span>
          </div>
        </div>
      </>
    ),
  },
];

// ---------------------------------------------------------------------------
// Disclosure data
// ---------------------------------------------------------------------------

const DISCLOSURE_ITEMS: DisclosureItem[] = [
  {
    id: 'q1',
    question: 'What is the WAI-ARIA Authoring Practices Guide?',
    answer: (
      <p>
        The WAI-ARIA Authoring Practices Guide (APG) is published by the W3C
        Web Accessibility Initiative. It provides detailed patterns and
        techniques for making web content and applications accessible to people
        with disabilities, including recommended ARIA usage, keyboard interaction
        models, and focus management strategies.
      </p>
    ),
  },
  {
    id: 'q2',
    question: 'Why is focus management important in modal dialogs?',
    answer: (
      <p>
        When a modal dialog opens, screen reader users and keyboard-only users
        need focus to move inside the dialog immediately. Without this,
        interaction continues in the inert background, causing confusion. When
        the dialog closes, returning focus to the trigger element ensures the
        user can continue their workflow from the exact point they left off.
      </p>
    ),
  },
  {
    id: 'q3',
    question: 'What is the roving tabindex pattern?',
    answer: (
      <p>
        Roving tabindex is a keyboard navigation pattern for composite widgets
        like tab lists, toolbars and menus. Only one element in the group has
        tabIndex=0 at any time — the rest have tabIndex=−1. This keeps the Tab
        key from stopping at every item; arrow keys move within the group
        instead. This matches native OS widget behaviour and reduces the number
        of Tab stops on a page.
      </p>
    ),
  },
  {
    id: 'q4',
    question: 'How does the hidden attribute differ from display:none?',
    answer: (
      <p>
        Both <code>hidden</code> and <code>display:none</code> remove the
        element visually and from the accessibility tree. However{' '}
        <code>hidden</code> is a semantic HTML attribute understood directly by
        browsers and assistive technologies. Using it on disclosure panels
        ensures collapsed content is truly inaccessible to keyboard and AT
        users — not merely visually concealed.
      </p>
    ),
  },
];

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

const App: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  /**
   * Ref typed as HTMLButtonElement so the exact DOM type is preserved.
   * Cast to RefObject<HTMLElement | null> when passing to Modal via `as`.
   */
  const modalTriggerRef = useRef<HTMLButtonElement>(null);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  /**
   * `inert` attribute (React 19 native support):
   * When the modal is open, all background content is made inert — it is
   * removed from the Tab order and the accessibility tree, so keyboard and
   * AT users cannot accidentally interact with the background.
   *
   * Using conditional spread (instead of inert={undefined}) to guarantee
   * the attribute is never present in the DOM when the modal is closed.
   */
  const inertProps = isModalOpen ? { inert: true } : {};

  return (
    <>
      {/* ===================================================================
          Page header — inert when modal is open
      ==================================================================== */}
      <header className="page-header" {...inertProps}>
        <h1>Accessibility Playground</h1>
        <p>
          Three WAI-ARIA-compliant components — Modal · Tabs · Disclosure —
          fully keyboard accessible, built from scratch.
        </p>
      </header>

      {/* ===================================================================
          Main content — inert when modal is open
      ==================================================================== */}
      <main {...inertProps}>
        {/* ================================================================
            Section 1 — Modal Dialog
        ================================================================ */}
        <section className="section-card" aria-labelledby="modal-section-heading">
          <h2 id="modal-section-heading">
            Modal Dialog <span className="badge">WAI-ARIA</span>
          </h2>
          <p className="description">
            Opens a dialog with focus trap, Escape to close, overlay click, and
            focus return. Tab / Shift+Tab cycle inside. Background is set to{' '}
            <code>inert</code> — no background element can receive focus while
            the dialog is open.
          </p>

          <button
            ref={modalTriggerRef}
            type="button"
            className="btn btn-primary"
            onClick={openModal}
            id="open-modal-btn"
          >
            ⬡ Open Modal Dialog
          </button>
        </section>

        {/* ================================================================
            Section 2 — Tabs
        ================================================================ */}
        <section className="section-card" aria-labelledby="tabs-section-heading">
          <h2 id="tabs-section-heading">
            Tabs <span className="badge">WAI-ARIA</span>
          </h2>
          <p className="description">
            Roving tabindex pattern — Arrow keys switch tabs, Tab moves into the
            panel. Home / End jump to first / last tab.
          </p>

          <Tabs tabs={TABS} defaultActiveId="overview" />
        </section>

        {/* ================================================================
            Section 3 — Disclosure / Accordion
        ================================================================ */}
        <section className="section-card" aria-labelledby="disclosure-section-heading">
          <h2 id="disclosure-section-heading">
            Disclosure <span className="badge">WAI-ARIA</span>
          </h2>
          <p className="description">
            Enter / Space toggle each item. Content is fully hidden (HTML{' '}
            <code>hidden</code> attribute) when collapsed — invisible to AT and
            keyboard navigation. Multiple items can be open simultaneously.
          </p>

          <Disclosure items={DISCLOSURE_ITEMS} />
        </section>
      </main>

      {/* ====================================================================
          Modal — rendered outside <main> so inert on <main> does not
          affect the dialog itself. See NOTES.md for the portal comparison.
      ==================================================================== */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title="Accessible Modal Dialog"
        triggerRef={modalTriggerRef as React.RefObject<HTMLElement | null>}
      >
        <p>
          This dialog follows the WAI-ARIA Dialog (Modal) pattern. While open:
        </p>
        <ul className="modal-list">
          <li>
            <strong>Tab</strong> and <strong>Shift+Tab</strong> cycle between
            focusable elements inside this dialog only.
          </li>
          <li>
            <strong>Escape</strong> closes the dialog.
          </li>
          <li>
            Clicking the <strong>overlay</strong> (dark area outside) closes
            the dialog.
          </li>
          <li>
            Focus returns to the <strong>"Open Modal Dialog"</strong> button
            when closed.
          </li>
          <li>
            Background content is <strong>inert</strong> — completely removed
            from keyboard and screen reader interaction.
          </li>
        </ul>
      </Modal>
    </>
  );
};

export default App;
