import { describe, expect, it } from "vitest";
import {
  addOrReplaceHighlight,
  buildPassageSegments,
  deleteHighlight,
  type HighlightRecord,
  splitSegmentsByParagraph,
  updateHighlight,
} from "../src/engine/highlight-engine";

const SAMPLE_TEXT = "The quick brown fox jumps over the lazy dog.";

describe("highlight-engine", () => {
  it("builds contiguous segments matching exact original string for non-overlapping highlights", () => {
    let list: HighlightRecord[] = [];
    list = addOrReplaceHighlight(list, {
      id: "h1",
      questionId: "Q1",
      startOffset: 4,
      endOffset: 9,
      color: "yellow",
      note: "speed",
    });
    list = addOrReplaceHighlight(list, {
      id: "h2",
      questionId: "Q1",
      startOffset: 16,
      endOffset: 19,
      color: "blue",
      note: "",
    });
    list = addOrReplaceHighlight(list, {
      id: "h3",
      questionId: "Q1",
      startOffset: 35,
      endOffset: 39,
      color: "underline",
      note: "",
    });

    const segments = buildPassageSegments(SAMPLE_TEXT, list);
    expect(segments.map((s) => s.text).join("")).toBe(SAMPLE_TEXT);
    expect(segments.filter((s) => s.highlight !== null)).toHaveLength(3);
  });

  it("resolves all 4 overlap cases cleanly without duplicate characters or offset drift", () => {
    // Case 1: Full cover [10, 20) covered by [5, 25)
    let fullCover = addOrReplaceHighlight([], {
      id: "h1",
      questionId: "Q1",
      startOffset: 10,
      endOffset: 20,
      color: "yellow",
      note: "",
    });
    fullCover = addOrReplaceHighlight(fullCover, {
      id: "h2",
      questionId: "Q1",
      startOffset: 5,
      endOffset: 25,
      color: "pink",
      note: "cover",
    });
    expect(fullCover).toHaveLength(1);
    expect(fullCover[0]).toMatchObject({ id: "h2", startOffset: 5, endOffset: 25 });
    expect(
      buildPassageSegments(SAMPLE_TEXT, fullCover)
        .map((s) => s.text)
        .join(""),
    ).toBe(SAMPLE_TEXT);

    // Case 2: Left partial overlap: existing [4, 15) + incoming [10, 22) -> [4, 10) + [10, 22)
    let leftOverlap = addOrReplaceHighlight([], {
      id: "h1",
      questionId: "Q1",
      startOffset: 4,
      endOffset: 15,
      color: "yellow",
      note: "",
    });
    leftOverlap = addOrReplaceHighlight(leftOverlap, {
      id: "h2",
      questionId: "Q1",
      startOffset: 10,
      endOffset: 22,
      color: "blue",
      note: "",
    });
    expect(leftOverlap).toHaveLength(2);
    expect(leftOverlap[0]).toMatchObject({ startOffset: 4, endOffset: 10 });
    expect(leftOverlap[1]).toMatchObject({ startOffset: 10, endOffset: 22 });

    // Case 3: Right partial overlap: existing [10, 25) + incoming [4, 16) -> [4, 16) + [16, 25)
    let rightOverlap = addOrReplaceHighlight([], {
      id: "h1",
      questionId: "Q1",
      startOffset: 10,
      endOffset: 25,
      color: "yellow",
      note: "",
    });
    rightOverlap = addOrReplaceHighlight(rightOverlap, {
      id: "h2",
      questionId: "Q1",
      startOffset: 4,
      endOffset: 16,
      color: "pink",
      note: "",
    });
    expect(rightOverlap).toHaveLength(2);
    expect(rightOverlap[0]).toMatchObject({ startOffset: 4, endOffset: 16 });
    expect(rightOverlap[1]).toMatchObject({ startOffset: 16, endOffset: 25 });

    // Case 4: Inner split: existing [4, 30) + incoming [10, 19) -> [4, 10), [10, 19), [19, 30)
    let innerSplit = addOrReplaceHighlight([], {
      id: "h1",
      questionId: "Q1",
      startOffset: 4,
      endOffset: 30,
      color: "yellow",
      note: "outer",
    });
    innerSplit = addOrReplaceHighlight(innerSplit, {
      id: "h2",
      questionId: "Q1",
      startOffset: 10,
      endOffset: 19,
      color: "blue",
      note: "inner",
    });
    expect(innerSplit).toHaveLength(3);
    expect(innerSplit[0]).toMatchObject({ startOffset: 4, endOffset: 10 });
    expect(innerSplit[1]).toMatchObject({ id: "h2", startOffset: 10, endOffset: 19 });
    expect(innerSplit[2]).toMatchObject({ startOffset: 19, endOffset: 30 });
    expect(new Set(innerSplit.map((h) => h.id)).size).toBe(3);
    expect(
      buildPassageSegments(SAMPLE_TEXT, innerSplit)
        .map((s) => s.text)
        .join(""),
    ).toBe(SAMPLE_TEXT);
  });

  it("updates notes with 240-char cap and deletes individual highlights cleanly", () => {
    const initial = addOrReplaceHighlight([], {
      id: "h1",
      questionId: "Q1",
      startOffset: 0,
      endOffset: 9,
      color: "yellow",
      note: "short",
    });

    const longNote = "x".repeat(300);
    const updated = updateHighlight(initial, "h1", {
      color: "pink",
      note: longNote,
    });
    expect(updated[0].color).toBe("pink");
    expect(updated[0].note).toHaveLength(240);

    const deleted = deleteHighlight(updated, "h1");
    expect(deleted).toEqual([]);
  });

  it("handles out-of-bounds, negative, or empty ranges safely without throwing", () => {
    const empty = addOrReplaceHighlight([], {
      questionId: "Q1",
      startOffset: 5,
      endOffset: 5,
      color: "yellow",
      note: "",
    });
    expect(empty).toEqual([]);

    const inverted = addOrReplaceHighlight([], {
      questionId: "Q1",
      startOffset: 10,
      endOffset: 3,
      color: "yellow",
      note: "",
    });
    expect(inverted).toEqual([]);

    const negative = addOrReplaceHighlight([], {
      questionId: "Q1",
      startOffset: -4,
      endOffset: 5,
      color: "yellow",
      note: "",
    });
    expect(negative).toEqual([]);

    const outOfBounds: HighlightRecord[] = [
      {
        id: "oob",
        questionId: "Q1",
        startOffset: -10,
        endOffset: 9999,
        color: "blue",
        note: "",
      },
    ];
    const segs = buildPassageSegments(SAMPLE_TEXT, outOfBounds);
    expect(segs).toHaveLength(1);
    expect(segs[0].text).toBe(SAMPLE_TEXT);
    expect(segs[0].startOffset).toBe(0);
    expect(segs[0].endOffset).toBe(SAMPLE_TEXT.length);
  });

  it("preserves exact canonical offsets across multi-paragraph \\n\\n passages", () => {
    const multi = "First paragraph here.\n\nSecond paragraph text.";
    const secondStart = multi.indexOf("Second");
    const list = addOrReplaceHighlight([], {
      id: "p2-hl",
      questionId: "Q2",
      startOffset: secondStart,
      endOffset: secondStart + 6,
      color: "blue",
      note: "para 2",
    });

    const byParagraph = splitSegmentsByParagraph(multi, list);
    expect(byParagraph).toHaveLength(2);
    expect(byParagraph[0].map((s) => s.text).join("")).toBe("First paragraph here.");
    expect(byParagraph[0][0].startOffset).toBe(0);

    expect(byParagraph[1].map((s) => s.text).join("")).toBe("Second paragraph text.");
    expect(byParagraph[1][0]).toMatchObject({
      text: "Second",
      startOffset: secondStart,
      endOffset: secondStart + 6,
    });
    expect(byParagraph[1][0].highlight?.id).toBe("p2-hl");
  });
});
