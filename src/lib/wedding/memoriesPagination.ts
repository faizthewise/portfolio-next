export type MemoryPageState<Cursor> = {
  cursor?: Cursor;
  hasMore: boolean;
  paged: boolean;
};

export function resetMemoryPage<Cursor>(): MemoryPageState<Cursor> {
  return { cursor: undefined, hasMore: false, paged: false };
}

export function applyMemoryHead<Cursor>(
  current: MemoryPageState<Cursor>,
  cursor: Cursor | undefined,
  hasMore: boolean
): MemoryPageState<Cursor> {
  return current.paged ? current : { cursor, hasMore, paged: false };
}

export function beginMemoryPage<Cursor>(
  current: MemoryPageState<Cursor>
): MemoryPageState<Cursor> {
  return { ...current, paged: true };
}

export function applyMemoryTail<Cursor>(
  current: MemoryPageState<Cursor>,
  cursor: Cursor | undefined,
  hasMore: boolean
): MemoryPageState<Cursor> {
  return { cursor, hasMore, paged: true };
}

// Snapshot metadata changes emit identical rows. Keeping the same array avoids
// repeating work such as favourite reads.
function unchangedRows<Row>(current: Row[], next: Row[]) {
  return current.length === next.length &&
    next.every(
      (row, index) =>
        row === current[index] ||
        JSON.stringify(row) === JSON.stringify(current[index])
    )
    ? current
    : next;
}

export function mergeMemoryRows<Row extends { id: string }>(
  current: Row[],
  incoming: Row[]
): Row[] {
  const incomingIds = new Set(incoming.map((row) => row.id));
  return unchangedRows(current, [
    ...incoming,
    ...current.filter((row) => !incomingIds.has(row.id)),
  ]);
}

export function appendMemoryRows<Row extends { id: string }>(
  current: Row[],
  incoming: Row[]
): Row[] {
  const known = new Set(current.map((row) => row.id));
  const added = incoming.filter((row) => !known.has(row.id));
  return added.length ? [...current, ...added] : current;
}
