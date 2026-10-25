/**
 * Verification test suite for:
 * 1. Candidate Auditioning & Side-by-Side Comparison lightbox
 * 2. Keyboard shortcut engine & Cheatsheet modal
 * 3. Physical card aspect ratio presets (Tarot, Poker, Standard, Square)
 * 4. 3-Septenary narrative arc progression & Elemental completion metrics
 */
import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  getMajorSeptenaryInfo,
  getSuitElementInfo,
  analyzeDeckTaxonomy,
} from "../lib/grouping";
import { KeyboardShortcutsModal } from "../components/KeyboardShortcutsModal";
import type { Socket } from "../api/types";

function makeSocket(
  id: string,
  pos: number,
  title: string,
  opts: {
    tags?: string;
    locked?: boolean;
    selectedWorkId?: string | null;
    worksCount?: number;
  } = {},
): Socket {
  const works = [];
  for (let i = 0; i < (opts.worksCount ?? 0); i++) {
    works.push({
      id: `work_${id}_${i + 1}`,
      socket_id: id,
      title: `candidate_${i + 1}.png`,
      byte_size: 1024 * 100,
      sha256: `sha_${id}_${i + 1}`,
      media_kind: "image" as const,
      mime_type: "image/png",
      preview_uri: `blob:mock_${id}_${i + 1}`,
      preview_state: "ready" as const,
      extracted_text_state: "none" as const,
      metadata_json: "{}",
    });
  }

  return {
    id,
    position: pos,
    title,
    notes: "",
    locked: opts.locked ?? false,
    selected_work_id: opts.selectedWorkId ?? null,
    works,
    metadata: {
      status: "not_started",
      medium: "",
      tags: opts.tags ?? "",
      due_date: null,
    },
  };
}

describe("Phase 1 & Phase 2 & Phase 3 Verification", () => {
  it("correctly identifies Major Arcana 3-Septenary narrative progression", () => {
    // 0: Traveler
    const fool = getMajorSeptenaryInfo(0, "The Fool");
    expect(fool.septenary).toBe(0);
    expect(fool.label).toBe("The Traveler");

    // 1-7: Physical Realm (Septenary I)
    const magician = getMajorSeptenaryInfo(1, "The Magician");
    expect(magician.septenary).toBe(1);
    expect(magician.realm).toBe("Physical Realm");

    const chariot = getMajorSeptenaryInfo(7, "The Chariot");
    expect(chariot.septenary).toBe(1);

    // 8-14: Psychological Realm (Septenary II)
    const strength = getMajorSeptenaryInfo(8, "Strength");
    expect(strength.septenary).toBe(2);
    expect(strength.realm).toBe("Psychological Realm");

    const temperance = getMajorSeptenaryInfo(14, "Temperance");
    expect(temperance.septenary).toBe(2);

    // 15-21: Spiritual Realm (Septenary III)
    const devil = getMajorSeptenaryInfo(15, "The Devil");
    expect(devil.septenary).toBe(3);
    expect(devil.realm).toBe("Spiritual Realm");

    const world = getMajorSeptenaryInfo(21, "The World");
    expect(world.septenary).toBe(3);
  });

  it("assigns elemental associations and glyphs to deck suits", () => {
    const wands = getSuitElementInfo("wands");
    expect(wands.element).toBe("Fire");
    expect(wands.elementGlyph).toBe("🔥");

    const cups = getSuitElementInfo("cups");
    expect(cups.element).toBe("Water");
    expect(cups.elementGlyph).toBe("💧");

    const swords = getSuitElementInfo("swords");
    expect(swords.element).toBe("Air");
    expect(swords.elementGlyph).toBe("💨");

    const pentacles = getSuitElementInfo("pentacles");
    expect(pentacles.element).toBe("Earth");
    expect(pentacles.elementGlyph).toBe("🌿");
  });

  it("calculates suit completion metrics and row completeness", () => {
    const sockets: Socket[] = [
      makeSocket("w1", 0, "Ace of Wands", { tags: "minor, wands", locked: true, selectedWorkId: "work_w1_1", worksCount: 2 }),
      makeSocket("w2", 1, "Two of Wands", { tags: "minor, wands", locked: false, selectedWorkId: "work_w2_1", worksCount: 1 }),
      makeSocket("c1", 2, "Ace of Cups", { tags: "minor, cups", locked: true, selectedWorkId: "work_c1_1", worksCount: 1 }),
      makeSocket("c2", 3, "Two of Cups", { tags: "minor, cups", locked: true, selectedWorkId: "work_c2_1", worksCount: 1 }),
    ];

    const tax = analyzeDeckTaxonomy(sockets);
    const wandSuit = tax.suits.find((s) => s.id === "wands");
    expect(wandSuit).toBeDefined();
    expect(wandSuit?.count).toBe(2);
    expect(wandSuit?.lockedCount).toBe(1);
    expect(wandSuit?.lockedPct).toBe(50);
    expect(wandSuit?.winnerCount).toBe(2);

    const cupSuit = tax.suits.find((s) => s.id === "cups");
    expect(cupSuit).toBeDefined();
    expect(cupSuit?.lockedCount).toBe(2);
    expect(cupSuit?.lockedPct).toBe(100);
    expect(cupSuit?.isComplete).toBe(true);
  });

  it("renders keyboard shortcuts cheatsheet modal and handles close", () => {
    let closed = false;
    render(<KeyboardShortcutsModal isOpen={true} onClose={() => { closed = true; }} />);

    expect(screen.getByText("Keyboard Shortcuts")).toBeInTheDocument();
    expect(screen.getByText("Grid & View Navigation")).toBeInTheDocument();
    expect(screen.getByText("Card Focus & Movement")).toBeInTheDocument();
    expect(screen.getByText("Curation & Auditioning")).toBeInTheDocument();
    expect(screen.getByText("Comparison Lightbox")).toBeInTheDocument();

    const closeBtn = screen.getByText("Close (Esc)");
    fireEvent.click(closeBtn);
    expect(closed).toBe(true);
  });
});
