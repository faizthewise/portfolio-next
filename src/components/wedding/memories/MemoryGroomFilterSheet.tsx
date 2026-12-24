import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MemoryGuestPanel } from "./MemoryGuestPanel";
import type { GalleryFilters } from "./MemoryGallery";
import styles from "./MemoryGroomGallery.module.css";

const scopes = [
  { value: "all", label: "All photos" },
  { value: "my", label: "My photos" },
  { value: "favorites", label: "Favourites" },
] as const;

export function MemoryGroomFilterSheet({
  filters,
  guests,
  moreToLoad,
  backgroundRef,
  fontClassName,
  onApply,
  onClose,
}: {
  filters: GalleryFilters;
  guests: string[];
  moreToLoad: boolean;
  backgroundRef: React.RefObject<HTMLElement>;
  fontClassName: string;
  onApply: (next: GalleryFilters) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(filters);
  const [search, setSearch] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const term = search.trim().toLocaleLowerCase();
  const matches = guests.filter((guest) =>
    guest.toLocaleLowerCase().includes(term)
  );

  // The on-screen keyboard shrinks the sheet after the field has focus.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    let frame = 0;
    const reveal = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        if (document.activeElement === searchInput.current)
          searchInput.current?.scrollIntoView({ block: "center" });
      });
    };
    viewport.addEventListener("resize", reveal);
    return () => {
      window.cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", reveal);
    };
  }, []);

  function clearSearch() {
    setSearch("");
    searchInput.current?.focus();
  }

  function guestOption(guest: string | null) {
    return (
      <label key={guest ?? ""} className={styles.guestOption}>
        <input
          type="radio"
          name="gallery-guest"
          checked={draft.guest === guest}
          onChange={() => setDraft({ ...draft, guest })}
        />
        <span>{guest ?? "All guests"}</span>
      </label>
    );
  }

  return (
    <MemoryGuestPanel
      title="Filter photos"
      theme="songket"
      backgroundRef={backgroundRef}
      className={fontClassName}
      contribution={{
        backdrop: styles.sheetBackdrop,
        panel: styles.sheet,
        header: (titleId) => (
          <header className={styles.sheetHeader}>
            <span className={styles.dragHandle} aria-hidden="true" />
            <h2 id={titleId}>Filter photos</h2>
            <button type="button" onClick={onClose} aria-label="Close filters">
              <X size={20} aria-hidden="true" />
            </button>
          </header>
        ),
      }}
      onClose={onClose}
    >
      <form
        className={styles.filterForm}
        onSubmit={(event) => {
          event.preventDefault();
          onApply(draft);
        }}
      >
        <fieldset className={styles.scopes}>
          <legend>Photo scope</legend>
          {scopes.map(({ value, label }) => (
            <label key={value} className={styles.chip}>
              <input
                type="radio"
                name="gallery-photo-scope"
                checked={draft.scope === value}
                onChange={() => setDraft({ ...draft, scope: value })}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className={styles.guests}>
          <legend>Shared by</legend>
          {draft.guest !== null && (
            <div className={styles.selectedGuest}>
              <p>{draft.guest}</p>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, guest: null })}
              >
                Clear guest
              </button>
            </div>
          )}
          <div className={styles.search}>
            <Search size={18} aria-hidden="true" />
            <input
              ref={searchInput}
              type="search"
              aria-label="Search guests by name"
              placeholder="Search guests"
              autoComplete="off"
              enterKeyHint="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") event.preventDefault();
              }}
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={clearSearch}
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className={styles.guestList}>
            {!term && guestOption(null)}
            {matches.map(guestOption)}
            {term && !matches.length && (
              <p className={styles.noResults}>No guests match your search.</p>
            )}
          </div>
          <p className={styles.visuallyHidden} role="status">
            {term &&
              `${matches.length} ${matches.length === 1 ? "guest" : "guests"}`}
          </p>
          {moreToLoad && (
            <p className={styles.note}>
              Names come from the photos loaded so far.
            </p>
          )}
        </fieldset>
        <div className={styles.sheetActions}>
          <button
            type="button"
            className={styles.secondaryAction}
            onClick={() => {
              setDraft({ scope: "all", guest: null });
              setSearch("");
            }}
          >
            Reset
          </button>
          <button type="submit" className={styles.primaryAction}>
            Show photos
          </button>
        </div>
      </form>
    </MemoryGuestPanel>
  );
}
