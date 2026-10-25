/**
 * Candidate Comparison & Audition Modal (US-F03, US-F07).
 *
 * Provides a side-by-side or focused comparative audition lightbox for all
 * candidate works attached to a socket.
 * - Split side-by-side view (2-4 columns) or single enlarged focus view with filmstrip.
 * - 1-click winner selection and clearance.
 * - ComfyUI generation metadata inspection (prompt, model, sampler, seed, steps, cfg).
 * - Forensic SHA-256 hash and file properties display.
 * - Full keyboard navigation: Arrow keys cycle focus, W selects winner, Esc closes.
 */
import { useEffect, useState, type KeyboardEvent } from "react";
import {
  parseWorkComfyMetadata,
  type Socket,
  type Work,
} from "../api/types";
import { useBoard } from "../state/context";
import { Modal } from "./Modal";

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface Props {
  socket: Socket;
  onClose: () => void;
  initialWorkId?: string | null;
}

export function CandidateComparisonModal({
  socket,
  onClose,
  initialWorkId,
}: Props) {
  const board = useBoard();
  const works = socket.works;
  const winnerId = socket.selected_work_id;

  const [activeIdx, setActiveIdx] = useState<number>(() => {
    if (initialWorkId) {
      const idx = works.findIndex((w) => w.id === initialWorkId);
      if (idx >= 0) return idx;
    }
    if (winnerId) {
      const idx = works.findIndex((w) => w.id === winnerId);
      if (idx >= 0) return idx;
    }
    return 0;
  });

  const [viewMode, setViewMode] = useState<"split" | "focus">(() =>
    works.length <= 4 ? "split" : "focus",
  );
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [zoomWork, setZoomWork] = useState<Work | null>(null);

  // Synchronize activeIdx if works change
  useEffect(() => {
    if (activeIdx >= works.length) {
      setActiveIdx(Math.max(0, works.length - 1));
    }
  }, [works.length, activeIdx]);

  // Global modal keyboard shortcuts
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIdx((i) => (i > 0 ? i - 1 : works.length - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIdx((i) => (i < works.length - 1 ? i + 1 : 0));
    } else if (e.key.toLowerCase() === "w" && works[activeIdx]) {
      e.preventDefault();
      const current = works[activeIdx];
      if (current.id === winnerId) {
        board.selectWinner(socket.id, null);
      } else {
        board.selectWinner(socket.id, current.id);
      }
    }
  };

  const handleSelectWinner = async (workId: string) => {
    if (workId === winnerId) {
      await board.selectWinner(socket.id, null);
    } else {
      await board.selectWinner(socket.id, workId);
    }
  };

  const handleRemoveWork = async (work: Work) => {
    const isWinner = work.id === winnerId;
    if (isWinner && confirmRemoveId !== work.id) {
      setConfirmRemoveId(work.id);
      return;
    }
    setConfirmRemoveId(null);
    await board.removeWork(socket.id, work.id, isWinner);
    if (works.length <= 1) {
      onClose();
    }
  };

  if (works.length === 0) {
    return (
      <Modal
        title={`Compare Candidates — Socket #${socket.position + 1}`}
        onClose={onClose}
      >
        <div style={{ padding: "2rem", textAlign: "center" }}>
          <p>No candidate works attached to this socket yet.</p>
          <button className="primary" onClick={onClose}>
            Close
          </button>
        </div>
      </Modal>
    );
  }

  const activeWork = works[activeIdx] ?? works[0];
  const activeMeta = parseWorkComfyMetadata(activeWork);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      data-testid="candidate-comparison-modal"
    >
      <div
        className="modal modal-comparison"
        role="dialog"
        aria-modal="true"
        aria-label={`Audition & Compare Candidates — Socket #${socket.position + 1}: ${socket.title || "Untitled"}`}
      >
        {/* Header */}
        <div className="comparison-header">
          <div className="comparison-title-block">
            <span className="badge" style={{ alignSelf: "flex-start" }}>
              Socket #{socket.position + 1}
            </span>
            <h2>
              {socket.title || `Socket #${socket.position + 1}`}
              <span className="comparison-count-tag">
                ({works.length} Candidate{works.length === 1 ? "" : "s"})
              </span>
            </h2>
          </div>

          <div className="comparison-toolbar">
            <div className="view-mode-group" role="group" aria-label="Comparison View Mode">
              <button
                type="button"
                className={`view-mode-btn ${viewMode === "split" ? "active" : ""}`}
                onClick={() => setViewMode("split")}
                title="View all candidates side-by-side"
                data-testid="compare-mode-split"
              >
                Side-by-Side (Split)
              </button>
              <button
                type="button"
                className={`view-mode-btn ${viewMode === "focus" ? "active" : ""}`}
                onClick={() => setViewMode("focus")}
                title="Focus on one candidate with filmstrip navigation"
                data-testid="compare-mode-focus"
              >
                Enlarged (Focus)
              </button>
            </div>

            <button
              type="button"
              className="ghost icon-btn"
              onClick={onClose}
              aria-label="Close comparison view"
              title="Close (Escape)"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Comparison Body */}
        <div className="comparison-body">
          {viewMode === "split" ? (
            /* Split View: 2 to 4 responsive columns */
            <div
              className="comparison-split-grid"
              style={{
                gridTemplateColumns: `repeat(${Math.min(works.length, 4)}, minmax(280px, 1fr))`,
              }}
            >
              {works.map((work, idx) => {
                const isWinner = work.id === winnerId;
                const isFocused = idx === activeIdx;
                const meta = parseWorkComfyMetadata(work);

                return (
                  <div
                    key={work.id}
                    className={`comparison-card ${isWinner ? "is-winner" : ""} ${isFocused ? "is-active" : ""}`}
                    onClick={() => setActiveIdx(idx)}
                    data-testid={`compare-card-${work.id}`}
                  >
                    <div className="comparison-card-topbar">
                      <span className="candidate-num">
                        Candidate #{idx + 1}
                      </span>
                      {isWinner ? (
                        <span className="badge winner">★ Winner</span>
                      ) : (
                        <span className="badge">Auditioning</span>
                      )}
                    </div>

                    <div
                      className="comparison-img-wrapper"
                      onDoubleClick={() => setZoomWork(work)}
                      title="Double-click to view enlarged"
                    >
                      {work.preview_uri ? (
                        <img
                          src={work.preview_uri}
                          alt={work.title}
                          loading="lazy"
                        />
                      ) : (
                        <div className="comparison-placeholder">
                          {work.media_kind === "image" ? "🖼️" : "📄"}
                        </div>
                      )}
                      <button
                        type="button"
                        className="comparison-zoom-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          setZoomWork(work);
                        }}
                        title="Enlarge candidate"
                        aria-label="Enlarge candidate"
                      >
                        🔍
                      </button>
                    </div>

                    <div className="comparison-card-actions">
                      <button
                        type="button"
                        className={isWinner ? "ghost" : "primary"}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectWinner(work.id);
                        }}
                        data-testid={`compare-select-winner-${work.id}`}
                      >
                        {isWinner ? "✓ Winner (Click to Clear)" : "⭐ Pick as Winner"}
                      </button>
                      <button
                        type="button"
                        className="danger ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveWork(work);
                        }}
                        title="Delete candidate work"
                        data-testid={`compare-remove-${work.id}`}
                      >
                        {confirmRemoveId === work.id ? "Confirm Delete?" : "🗑"}
                      </button>
                    </div>

                    <div className="comparison-meta-box">
                      <div className="meta-row">
                        <span className="meta-k">File:</span>
                        <span className="meta-v mono" title={work.title}>
                          {work.title}
                        </span>
                      </div>
                      {work.byte_size > 0 && (
                        <div className="meta-row">
                          <span className="meta-k">Size:</span>
                          <span className="meta-v">
                            {formatBytes(work.byte_size)}
                          </span>
                        </div>
                      )}
                      {meta?.model && (
                        <div className="meta-row">
                          <span className="meta-k">Model:</span>
                          <span className="meta-v mono" title={meta.model}>
                            {meta.model.split("/").pop()?.split("\\").pop()}
                          </span>
                        </div>
                      )}
                      {meta?.sampler_name && (
                        <div className="meta-row">
                          <span className="meta-k">Sampler:</span>
                          <span className="meta-v">
                            {meta.sampler_name} / {meta.scheduler || "normal"}
                          </span>
                        </div>
                      )}
                      {meta?.seed !== undefined && (
                        <div className="meta-row">
                          <span className="meta-k">Seed:</span>
                          <span className="meta-v mono">{meta.seed}</span>
                        </div>
                      )}
                      {meta?.positive_prompt && (
                        <div className="meta-prompt">
                          <span className="meta-k">Prompt:</span>
                          <p>{meta.positive_prompt}</p>
                        </div>
                      )}
                      <div className="meta-sha">
                        <span className="meta-k">SHA-256:</span>
                        <code title={work.sha256}>
                          {work.sha256.slice(0, 12)}…
                        </code>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Focus View: Large main preview + right filmstrip & detailed inspector */
            <div className="comparison-focus-layout">
              <div className="comparison-focus-main">
                <div
                  className="comparison-focus-img-container"
                  onDoubleClick={() => setZoomWork(activeWork)}
                  title="Double-click to open full-screen zoom"
                >
                  {activeWork.preview_uri ? (
                    <img
                      src={activeWork.preview_uri}
                      alt={activeWork.title}
                    />
                  ) : (
                    <div className="comparison-placeholder">
                      {activeWork.media_kind === "image" ? "🖼️" : "📄"}
                    </div>
                  )}
                  {activeWork.id === winnerId && (
                    <div className="focus-winner-badge">
                      ★ Active Deck Winner
                    </div>
                  )}
                </div>

                <div className="comparison-focus-controls">
                  <div className="filmstrip-controls">
                    <button
                      type="button"
                      className="ghost"
                      onClick={() =>
                        setActiveIdx((i) => (i > 0 ? i - 1 : works.length - 1))
                      }
                      title="Previous candidate (←)"
                    >
                      ◀ Previous
                    </button>
                    <span className="filmstrip-index">
                      Candidate {activeIdx + 1} of {works.length}
                    </span>
                    <button
                      type="button"
                      className="ghost"
                      onClick={() =>
                        setActiveIdx((i) => (i < works.length - 1 ? i + 1 : 0))
                      }
                      title="Next candidate (→)"
                    >
                      Next ▶
                    </button>
                  </div>

                  <div className="focus-action-btns">
                    <button
                      type="button"
                      className={activeWork.id === winnerId ? "ghost" : "primary"}
                      onClick={() => handleSelectWinner(activeWork.id)}
                    >
                      {activeWork.id === winnerId
                        ? "✓ Winner (Click to Clear)"
                        : "⭐ Pick as Winner (W)"}
                    </button>
                    <button
                      type="button"
                      className="ghost"
                      onClick={() => setZoomWork(activeWork)}
                    >
                      🔍 Zoom
                    </button>
                    <button
                      type="button"
                      className="danger ghost"
                      onClick={() => handleRemoveWork(activeWork)}
                    >
                      {confirmRemoveId === activeWork.id
                        ? "Confirm Delete?"
                        : "🗑 Remove"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Focus Sidebar: Filmstrip thumbnails and detailed metadata */}
              <div className="comparison-focus-sidebar">
                <h3>Candidate Filmstrip</h3>
                <div className="comparison-filmstrip">
                  {works.map((w, idx) => {
                    const isWinner = w.id === winnerId;
                    const isSelected = idx === activeIdx;

                    return (
                      <button
                        key={w.id}
                        type="button"
                        className={`filmstrip-item ${isSelected ? "selected" : ""} ${isWinner ? "winner" : ""}`}
                        onClick={() => setActiveIdx(idx)}
                        title={`Select Candidate ${idx + 1}`}
                      >
                        {w.preview_uri ? (
                          <img
                            src={w.preview_uri}
                            alt={w.title}
                          />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                        <span className="filmstrip-label">#{idx + 1}</span>
                        {isWinner && <span className="filmstrip-star">★</span>}
                      </button>
                    );
                  })}
                </div>

                <div className="focus-metadata-inspector">
                  <h3>Forensic & Generation Data</h3>
                  <div className="meta-row">
                    <span className="meta-k">File Name:</span>
                    <span className="meta-v mono">
                      {activeWork.title}
                    </span>
                  </div>
                  <div className="meta-row">
                    <span className="meta-k">Media Kind:</span>
                    <span className="meta-v">{activeWork.media_kind}</span>
                  </div>
                  {activeWork.byte_size > 0 && (
                    <div className="meta-row">
                      <span className="meta-k">File Size:</span>
                      <span className="meta-v">
                        {formatBytes(activeWork.byte_size)}
                      </span>
                    </div>
                  )}
                  {activeMeta?.model && (
                    <div className="meta-row">
                      <span className="meta-k">Model:</span>
                      <span className="meta-v mono">{activeMeta.model}</span>
                    </div>
                  )}
                  {activeMeta?.sampler_name && (
                    <div className="meta-row">
                      <span className="meta-k">Sampling:</span>
                      <span className="meta-v">
                        {activeMeta.sampler_name} / {activeMeta.scheduler}
                      </span>
                    </div>
                  )}
                  {activeMeta?.steps && (
                    <div className="meta-row">
                      <span className="meta-k">Steps / CFG:</span>
                      <span className="meta-v">
                        {activeMeta.steps} steps @ CFG {activeMeta.cfg ?? 7}
                      </span>
                    </div>
                  )}
                  {activeMeta?.seed !== undefined && (
                    <div className="meta-row">
                      <span className="meta-k">Seed:</span>
                      <span className="meta-v mono">{activeMeta.seed}</span>
                    </div>
                  )}
                  {activeMeta?.positive_prompt && (
                    <div className="meta-prompt">
                      <span className="meta-k">Positive Prompt:</span>
                      <p>{activeMeta.positive_prompt}</p>
                    </div>
                  )}
                  {activeMeta?.negative_prompt && (
                    <div className="meta-prompt">
                      <span className="meta-k">Negative Prompt:</span>
                      <p className="faint">{activeMeta.negative_prompt}</p>
                    </div>
                  )}
                  <div className="meta-sha">
                    <span className="meta-k">SHA-256 Checksum:</span>
                    <code className="mono">{activeWork.sha256}</code>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="comparison-footer">
          <span className="comparison-shortcut-hint">
            Shortcuts: <kbd>←</kbd> <kbd>→</kbd> Navigate candidates &bull;{" "}
            <kbd>W</kbd> Pick/Clear Winner &bull; <kbd>Esc</kbd> Close
          </span>
          <button type="button" className="primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>

      {/* Fullscreen Zoom Lightbox */}
      {zoomWork && (
        <div
          className="zoom-lightbox-backdrop"
          onClick={() => setZoomWork(null)}
          title="Click to dismiss zoom"
        >
          <div className="zoom-lightbox-content">
            <img
              src={zoomWork.preview_uri || ""}
              alt={zoomWork.title}
            />
            <button
              type="button"
              className="zoom-close-btn"
              onClick={() => setZoomWork(null)}
              aria-label="Close zoom"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
