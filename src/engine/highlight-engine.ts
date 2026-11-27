export type HighlightColor = "yellow" | "blue" | "pink" | "underline";

export interface HighlightRecord {
  id: string;
  questionId: string;
  startOffset: number;
  endOffset: number;
  color: HighlightColor;
  note: string;
}

export interface PassageSegment {
  text: string;
  startOffset: number;
  endOffset: number;
  highlight: HighlightRecord | null;
}

const MAX_NOTE_LENGTH = 240;

function makeUniqueId(base: string, usedIds: Set<string>): string {
  if (!usedIds.has(base)) {
    usedIds.add(base);
    return base;
  }
  let counter = 2;
  while (usedIds.has(`${base}-${counter}`)) {
    counter += 1;
  }
  const nextId = `${base}-${counter}`;
  usedIds.add(nextId);
  return nextId;
}

/**
 * Add or replace a highlight range, cleanly resolving any partial or full
 * overlaps against existing highlights so character offsets never corrupt.
 */
export function addOrReplaceHighlight(
  existing: HighlightRecord[],
  incoming: Omit<HighlightRecord, "id"> & { id?: string },
): HighlightRecord[] {
  const sortedExisting = [...existing].sort(
    (a, b) => a.startOffset - b.startOffset || a.endOffset - b.endOffset,
  );

  if (
    !Number.isFinite(incoming.startOffset) ||
    !Number.isFinite(incoming.endOffset)
  ) {
    return sortedExisting;
  }

  const startOffset = Math.floor(incoming.startOffset);
  const endOffset = Math.floor(incoming.endOffset);

  if (startOffset < 0 || endOffset <= startOffset) {
    return sortedExisting;
  }

  const usedIds = new Set(existing.map((item) => item.id));
  const resolved: HighlightRecord[] = [];

  for (const item of existing) {
    if (item.questionId !== incoming.questionId) {
      resolved.push(item);
      continue;
    }

    // No overlap
    if (item.endOffset <= startOffset || item.startOffset >= endOffset) {
      resolved.push(item);
      continue;
    }

    // Existing highlight is completely covered by incoming range
    if (item.startOffset >= startOffset && item.endOffset <= endOffset) {
      continue;
    }

    // Existing highlight strictly wraps incoming range -> split into two segments
    if (item.startOffset < startOffset && item.endOffset > endOffset) {
      resolved.push({
        ...item,
        endOffset: startOffset,
      });
      resolved.push({
        ...item,
        id: makeUniqueId(item.id, usedIds),
        startOffset: endOffset,
      });
      continue;
    }

    // Partial overlap on the left
    if (
      item.startOffset < startOffset &&
      item.endOffset > startOffset &&
      item.endOffset <= endOffset
    ) {
      resolved.push({
        ...item,
        endOffset: startOffset,
      });
      continue;
    }

    // Partial overlap on the right
    if (
      item.startOffset >= startOffset &&
      item.startOffset < endOffset &&
      item.endOffset > endOffset
    ) {
      resolved.push({
        ...item,
        startOffset: endOffset,
      });
    }
  }

  const newId =
    incoming.id && incoming.id.trim().length > 0
      ? incoming.id
      : makeUniqueId(
          `hl-${startOffset}-${endOffset}`,
          usedIds,
        );

  resolved.push({
    id: newId,
    questionId: incoming.questionId,
    startOffset,
    endOffset,
    color: incoming.color,
    note: (incoming.note ?? "").slice(0, MAX_NOTE_LENGTH),
  });

  return resolved.sort(
    (a, b) => a.startOffset - b.startOffset || a.endOffset - b.endOffset,
  );
}

/**
 * Update color and/or note on an existing highlight (note capped at 240 chars).
 */
export function updateHighlight(
  existing: HighlightRecord[],
  id: string,
  patch: { color?: HighlightColor; note?: string },
): HighlightRecord[] {
  return existing.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      color: patch.color ?? item.color,
      note:
        patch.note !== undefined
          ? patch.note.slice(0, MAX_NOTE_LENGTH)
          : item.note,
    };
  });
}

/**
 * Delete an individual highlight record by id.
 */
export function deleteHighlight(
  existing: HighlightRecord[],
  id: string,
): HighlightRecord[] {
  return existing.filter((item) => item.id !== id);
}

/**
 * Convert canonical passage text and highlight records into contiguous,
 * non-overlapping segments covering [0, canonicalText.length) exactly.
 */
export function buildPassageSegments(
  canonicalText: string,
  highlights: HighlightRecord[],
): PassageSegment[] {
  const len = canonicalText.length;
  if (len === 0) {
    return [];
  }

  const normalized = highlights
    .map((h) => {
      const start = Number.isFinite(h.startOffset)
        ? Math.max(0, Math.min(len, Math.floor(h.startOffset)))
        : 0;
      const end = Number.isFinite(h.endOffset)
        ? Math.max(0, Math.min(len, Math.floor(h.endOffset)))
        : 0;
      return { record: h, start, end };
    })
    .filter((entry) => entry.end > entry.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const segments: PassageSegment[] = [];
  let cursor = 0;

  for (const entry of normalized) {
    const effStart = Math.max(cursor, entry.start);
    if (effStart >= entry.end) {
      continue;
    }

    if (effStart > cursor) {
      segments.push({
        text: canonicalText.slice(cursor, effStart),
        startOffset: cursor,
        endOffset: effStart,
        highlight: null,
      });
    }

    segments.push({
      text: canonicalText.slice(effStart, entry.end),
      startOffset: effStart,
      endOffset: entry.end,
      highlight: entry.record,
    });
    cursor = entry.end;
  }

  if (cursor < len) {
    segments.push({
      text: canonicalText.slice(cursor, len),
      startOffset: cursor,
      endOffset: len,
      highlight: null,
    });
  }

  return segments;
}

/**
 * Split canonical passage text on "\n\n" into per-paragraph segments while
 * preserving exact canonical character offsets across paragraphs.
 */
export function splitSegmentsByParagraph(
  canonicalText: string,
  highlights: HighlightRecord[],
): PassageSegment[][] {
  if (canonicalText.length === 0) {
    return [];
  }

  const allSegments = buildPassageSegments(canonicalText, highlights);
  const rawParagraphs = canonicalText.split("\n\n");
  const result: PassageSegment[][] = [];

  let offset = 0;
  for (const rawPara of rawParagraphs) {
    const paraStart = offset;
    const paraEnd = offset + rawPara.length;
    offset = paraEnd + 2; // advance past "\n\n"

    if (rawPara.length === 0) {
      continue;
    }

    const paraSegments: PassageSegment[] = [];
    for (const seg of allSegments) {
      const iStart = Math.max(seg.startOffset, paraStart);
      const iEnd = Math.min(seg.endOffset, paraEnd);
      if (iEnd > iStart) {
        paraSegments.push({
          text: canonicalText.slice(iStart, iEnd),
          startOffset: iStart,
          endOffset: iEnd,
          highlight: seg.highlight,
        });
      }
    }

    result.push(paraSegments);
  }

  return result;
}
