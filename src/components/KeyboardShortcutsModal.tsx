/**
 * Keyboard Shortcuts Cheatsheet Modal.
 *
 * Displays all keyboard accelerators for Cartouche:
 * - Grid navigation & layout
 * - Card curation & locks
 * - Candidate auditioning & comparison
 */
import { Modal } from "./Modal";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface ShortcutItem {
  keys: string[];
  description: string;
}

interface ShortcutSection {
  title: string;
  items: ShortcutItem[];
}

const SHORTCUT_SECTIONS: ShortcutSection[] = [
  {
    title: "Grid & View Navigation",
    items: [
      { keys: ["1", "2", "3", "4"], description: "Change grid column density (1 to 4 columns)" },
      { keys: ["G"], description: "Switch to continuous Sequential Grid view" },
      { keys: ["S"], description: "Switch to Sectioned (Major Arcana & Suits) view" },
      { keys: ["M"], description: "Switch to Synchronized Table Matrix view" },
      { keys: ["P"], description: "Toggle Planning Scratchpad & Symbolism workspace" },
      { keys: ["V"], description: "Toggle Light / Dark UI theme" },
      { keys: ["?"], description: "Open this keyboard shortcuts cheatsheet" },
    ],
  },
  {
    title: "Card Focus & Movement",
    items: [
      { keys: ["↑", "↓", "←", "→"], description: "Traverse cards in grid or table matrix" },
      { keys: ["Home", "End"], description: "Jump to first / last card in current view" },
      { keys: ["Enter", "Space"], description: "Open card detail panel" },
      { keys: ["Alt + ←", "Alt + →"], description: "Reorder unlocked card left or right" },
      { keys: ["Esc"], description: "Close detail drawer, comparison lightbox, or modal" },
    ],
  },
  {
    title: "Curation & Auditioning",
    items: [
      { keys: ["W"], description: "Toggle winner selection on focused card or in lightbox" },
      { keys: ["L"], description: "Toggle lock on focused card (pin winner against changes)" },
      { keys: ["‹", "›"], description: "Audition previous / next candidate directly on card" },
      { keys: ["Right-Click"], description: "Card fast context menu (status, license, editor)" },
    ],
  },
  {
    title: "Comparison Lightbox",
    items: [
      { keys: ["←", "→"], description: "Navigate between candidate works in lightbox" },
      { keys: ["1" , "2", "3", "4"], description: "Directly select candidate 1–4 as winner" },
      { keys: ["Z"], description: "Toggle fullscreen zoom inspection view" },
      { keys: ["S"], description: "Toggle Split side-by-side vs Focus filmstrip view" },
    ],
  },
];

export function KeyboardShortcutsModal({ isOpen, onClose }: Props) {
  if (!isOpen) return null;

  return (
    <Modal title="Keyboard Shortcuts" onClose={onClose}>
      <div className="shortcuts-modal-container">
        <p className="shortcuts-intro">
          Cartouche is designed for rapid physical-deck curation and keyboard-first workflows.
        </p>

        <div className="shortcuts-grid">
          {SHORTCUT_SECTIONS.map((section) => (
            <div key={section.title} className="shortcuts-section">
              <h4 className="shortcuts-section-title">{section.title}</h4>
              <div className="shortcuts-list">
                {section.items.map((item, idx) => (
                  <div key={idx} className="shortcut-row">
                    <span className="shortcut-desc">{item.description}</span>
                    <div className="shortcut-keys">
                      {item.keys.map((k, kIdx) => (
                        <kbd key={kIdx} className="shortcut-key">
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="shortcuts-modal-footer">
          <button type="button" onClick={onClose} className="shortcuts-close-btn">
            Close (Esc)
          </button>
        </div>
      </div>
    </Modal>
  );
}
