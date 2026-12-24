// Pure rules for browsing the gallery, kept apart from the components.

export type ArrivalState = {
  known: ReadonlySet<string>;
  held: ReadonlySet<string>;
};

export function createArrivalState(): ArrivalState {
  return { known: new Set(), held: new Set() };
}

// Photos that appear above everything already shown would push the grid down.
// While the guest is scrolled into the grid they wait instead. Older pages are
// appended below, so they are never held.
export function holdNewPhotos(
  current: ArrivalState,
  ids: string[],
  scrolled: boolean
): ArrivalState {
  const firstKnown = ids.findIndex(
    (id) => current.known.has(id) && !current.held.has(id)
  );
  const held = new Set<string>();
  if (scrolled && firstKnown >= 0) {
    ids.forEach((id, index) => {
      if (
        current.held.has(id) ||
        (index < firstKnown && !current.known.has(id))
      )
        held.add(id);
    });
  }
  return { known: new Set(ids), held };
}

export const emptyPageLimit = 3;

export type FilteredPages = { matched: number; misses: number };

// Counts consecutive pages that added nothing to a guest or favourites filter,
// so that a narrow filter cannot walk through the whole album on its own.
export function trackFilteredPage(
  current: FilteredPages,
  matched: number
): FilteredPages {
  return {
    matched,
    misses: matched > current.matched ? 0 : current.misses + 1,
  };
}

export const answerDeadline = 10_000;

// Firestore reports an empty album from its cache while the server is out of
// reach, so only the server's empty answer counts.
export function feedStatus(
  status: "loading" | "ready" | "error",
  feed: {
    rows: number;
    fromServer: boolean;
    online: boolean;
    overdue: boolean;
  }
) {
  if (status === "error") return status;
  if (feed.rows) return status;
  if (status === "ready") {
    if (!feed.online) return "error";
    if (feed.fromServer) return status;
  }
  return feed.overdue ? "error" : "loading";
}

// What "Add a photo" leads to, given what is known about the guest's allowance.
export function contributionStep(
  quota: "loading" | "ready" | "error",
  remaining: number
): "wait" | "camera" | "home" {
  if (quota === "loading") return "wait";
  return quota === "ready" && remaining > 0 ? "camera" : "home";
}

// A loaded number is never presented as the total while more remain.
export function sharedPhotoLabel(
  loaded: number,
  hasMore: boolean,
  total?: number
) {
  if (hasMore && total === undefined) return "";
  const count = hasMore ? Math.max(total ?? 0, loaded) : loaded;
  return `${count} shared ${count === 1 ? "photo" : "photos"}`;
}

// Forgets one guest's place, waiting photos and total when another takes over.
// The first guest to be identified keeps what is already there.
export function claimAlbumMemory(
  memory: {
    guestUid?: string;
    album: {
      scroll: { photos: number; uploads: number };
      arrivals: ArrivalState;
    };
    totals: { my?: number };
  },
  uid: string
) {
  if (!uid || memory.guestUid === uid) return;
  if (memory.guestUid) {
    // The scroll object is shared with its listener, so it is cleared in place.
    memory.album.scroll.photos = 0;
    memory.album.scroll.uploads = 0;
    memory.album.arrivals = createArrivalState();
    delete memory.totals.my;
  }
  memory.guestUid = uid;
}
