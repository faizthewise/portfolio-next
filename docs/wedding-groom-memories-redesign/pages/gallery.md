# Gallery — The Living Album

## 1. Purpose

Redesign and optimise the existing wedding Gallery page.

The Gallery should feel like a beautifully curated digital
wedding album that guests can continuously explore throughout
the wedding reception.

The primary experience is browsing photographs quickly and
effortlessly on mobile devices.

Image loading performance is a first-class acceptance criterion.

## 2. Scope

Include:

- Gallery page masthead.
- Shared Gallery tab navigation.
- Photos tab.
- Photo grid.
- Photo loading behaviour.
- Favourite controls.
- Gallery toolbar.
- Photo filter bottom sheet.
- Guest selection.
- Empty, loading and error states.
- Gallery contribution entry point.
- Bottom navigation visual consistency.

Exclude:

- Redesigning the individual photo viewer.
- Redesigning the camera experience.
- Redesigning the upload experience.
- Redesigning Wishes tab content.
- Redesigning Voice notes tab content.
- Redesigning My album.
- Changes to unrelated pages.

Preserve existing functionality outside this scope.

## 3. Creative direction

Theme: Serene Heirloom — The Living Album

Inherit the approved Home V2 visual identity.

The Gallery should be more restrained than Home.

Allow the photographs to become the dominant visual element.

Maintain:

- Porcelain ivory background.
- Powder blue accents.
- Champagne-gold embroidery.
- Existing calligraphy.
- Existing editorial serif typography.
- Existing interface typography.
- Existing approved icon family.
- Existing songket design language.

Avoid:

- Large decorative illustrations.
- Excessive botanical artwork.
- Large hero sections.
- Heavy borders around photographs.
- Excessive shadows.
- Decorative overlays over guest photographs.
- Generic dashboard styling.
- Burgundy and dusty pink styling.

## 4. Artwork restrictions

The current agent does not have image-generation capabilities.

Do not attempt to generate new raster artwork.

Reuse the existing approved Home V2 assets.

Inspect the existing asset directory and identify:

- Songket corner ornaments.
- Embroidered dividers.
- Existing geometric motifs.
- Existing paper textures.
- Approved empty album illustration.
- Existing shared visual components.

Reuse available approved assets where appropriate.

Do not create low-quality placeholder illustrations.

Do not recreate existing botanical assets programmatically.

If an asset is unavailable, use a simplified typography-based
composition and report the missing asset separately.

Do not block implementation on optional artwork.

---

# PART A — VISUAL DESIGN

## 5. Compact wedding masthead

Redesign the Gallery header to provide a compact continuation
of the Home V2 wedding identity.

Content:

Faiz & Harissa

Our day, together

Remove the existing hashtag from this page.

Remove the existing supporting subtitle to maximise gallery
browsing space.

Use:

- The approved wedding calligraphy.
- Midnight ink typography.
- Small powder blue and gold songket corner ornaments.
- A restrained champagne-gold decorative divider.
- Existing porcelain ivory background.

Do not reproduce the full Home masthead.

Do not include the large floral arrangements or architectural
arches.

Suggested dimensions at typical mobile widths:

- Couple's names: 32–38px.
- Page heading: 24–28px.
- Songket corner width: 12–16% of viewport.
- Total masthead height: approximately 110–140px.

Allow flexibility for accessibility and smaller screens.

The header should scroll away naturally.

The first row of photographs should appear as early as
reasonably possible.

At a typical 390 × 844 viewport, aim to display at least
three complete rows of photographs at default text size.

## 6. Gallery tab navigation

Retain:

- Photos
- Wishes
- Voice notes

Create an elegant horizontal tab navigation.

Use:

- Existing outlined icons.
- Deep slate blue active text.
- Muted slate inactive text.
- Subtle pale blue active surface where appropriate.
- Refined active underline.
- Thin silver-blue separator.
- Clear active-state distinction.

Ensure all three destinations remain visible on common mobile
screen widths.

Keep the navigation sticky while browsing.

Respect browser safe areas.

Avoid allowing sticky navigation to obscure focused controls
or restored scroll positions.

Preserve existing tab behaviour.

Avoid unnecessary data reloads when switching tabs.

## 7. Gallery toolbar

Create a compact toolbar beneath the tabs.

Left side:

- Current photo scope.
- Total memory count when reliably available.

Examples:

All photos
128 memories

My photos
12 memories

Favourites
8 memories

Do not represent the currently loaded item count as the total
gallery count.

If the total is unavailable, omit the count or use accurate
loaded-count wording.

Right side:

- Filters button.
- Compact add-photo action.

The Filters button should include:

- Outlined adjustment icon.
- Filters label.
- Active filter count where applicable.

The add-photo action should:

- Use the existing camera or contribution flow.
- Remain visually secondary to browsing.
- Have an accessible name.
- Reuse existing application behaviour.

Do not introduce an additional upload mechanism.

Avoid overcrowding the toolbar on narrow devices.

Preserve access to the contribution action during browsing
without unnecessarily reducing the visible gallery area.

## 8. Photo grid

Retain the existing three-column mobile grid.

Suggested layout:

- Mobile: 3 columns.
- Tablet: 4–5 columns where appropriate.
- Desktop: adapt to available content width.
- Mobile horizontal padding: 12–16px.
- Grid gap: 3–4px.
- Thumbnail aspect ratio: 1:1.
- Corner radius: 6–8px.

Use consistent square thumbnail containers.

Preserve the original image proportions using appropriate
object-fit behaviour.

Do not stretch photographs.

Avoid unnecessary photographic frames, outlines or shadows.

Preserve full-resolution originals for the existing viewer
and download functionality.

The grid should feel continuous, lightweight and immersive.

Do not introduce masonry layouts that cause unstable positioning
while photographs are loading.

## 9. Favourite interaction

Refine the existing favourite button.

Use:

- Subtle translucent charcoal surface.
- White outlined heart for inactive state.
- Filled heart for active state.
- Small visible circular treatment.
- Minimum 44 × 44px effective touch target.
- Subtle tactile feedback.

Suggested visible circle size: 26–30px.

Ensure the control remains readable against both light
and dark photographs.

Avoid expensive backdrop-filter effects on every thumbnail.

Preserve existing favourite behaviour.

Ensure pressing the favourite control does not accidentally
open the photograph.

Prevent duplicate favourite requests.

If optimistic updates are supported, correctly roll back
failed operations.

Preserve consistency between the gallery grid and photo viewer.

## 10. Photo filter bottom sheet

Retain the existing bottom sheet interaction.

Use:

- Porcelain ivory or pearl white surface.
- Approximately 24px top corner radius.
- Small drag handle where appropriate.
- Editorial serif heading.
- Accessible close button.
- Existing slate blue primary action.

Heading:

Filter photos

### Photo scope

Replace the existing vertical radio list with a compact
selection of single-select chips.

Options:

- All photos
- My photos
- Favourites

Use appropriate underlying radio semantics.

Selected treatment:

- Deep slate blue surface.
- White text.

Unselected treatment:

- Pearl white surface.
- Silver-blue border.
- Slate blue text.

Allow wrapping where required.

Preserve existing selection rules and supported filter
combinations.

### Shared by

Improve guest selection for potentially hundreds of contributors.

Provide a searchable guest selection experience.

Requirements:

- Default option: All guests.
- Search by guest name.
- Case-insensitive matching.
- Clear selected guest.
- Clear search state.
- Empty search results presentation.
- Accessible keyboard interaction.
- Mobile-friendly scrolling.

Use existing contributor data and APIs.

Do not download the entire gallery solely to construct
the guest list.

If contributor data is paginated, preserve appropriate
server-side search or pagination.

### Bottom actions

Secondary:

Reset

Primary:

Show photos

Include the result count only when accurate and available
without unnecessary requests.

Maintain safe-area spacing.

Keep actions accessible when the mobile keyboard is open.

Closing the sheet without applying should preserve the
previously committed filters.

Reset and apply behaviour must remain consistent with
existing business rules.

Display the number of active filters on the toolbar.

## 11. Loading presentation

Replace the button-like loading indicator with a progressive
loading experience.

Initial loading:

- Render page structure immediately.
- Reserve square thumbnail positions.
- Display subtle mist blue skeleton placeholders.
- Avoid large full-page loading spinners.

Incremental loading:

- Retain all existing photographs.
- Append appropriately sized skeleton placeholders.
- Replace each placeholder independently as its photograph
  becomes ready.
- Avoid blocking existing image interactions.

Use subtle opacity transitions of approximately 120–180ms.

Avoid expensive animations across large numbers of elements.

Respect reduced-motion preferences.

Do not introduce artificial loading delays.

## 12. Empty and error states

### Empty gallery

Use the existing approved empty wedding album illustration
if available.

Heading:

Every memory starts somewhere

Description:

Be the first to share a little moment from our day.

Action:

Add a photo

### No matching filters

Heading:

No photos found

Description:

Try changing your filters to discover more memories.

Action:

Clear filters

### Individual image failure

Retain the thumbnail's allocated dimensions.

Display a restrained retry control.

Do not fail the entire grid because a single image is unavailable.

### Gallery retrieval failure

Display a clear retry action.

Preserve already loaded gallery content wherever possible.

Differentiate between:

- Initial loading.
- Incremental loading.
- Empty gallery.
- Empty filtered results.
- Retrieval failure.
- Individual image failure.
- End of available photographs.

## 13. Footer and bottom navigation

Reuse the approved Home V2 navigation.

Preserve all existing routes and active states.

Retain a discreet visibility notice:

Photos, wishes and shared voice notes are visible to anyone
with the album link.

Ensure this accurately reflects existing privacy behaviour.

Provide sufficient bottom spacing so that the final photograph,
retry controls and footer remain accessible above navigation.

---

# PART B — IMAGE PERFORMANCE

## 14. Performance objectives

The Gallery must support continuous mobile browsing throughout
a busy wedding reception.

Assume:

- Many simultaneous guests.
- Inconsistent mobile connections.
- Congested venue Wi-Fi.
- Large original photographs.
- Hundreds or potentially thousands of gallery records.
- Mobile devices with limited memory.

Prioritise:

1. Fast initial visible photographs.
2. Low image transfer size.
3. Smooth scrolling.
4. Efficient incremental loading.
5. Stable layout.
6. Reliable caching.
7. Low memory usage.
8. Graceful recovery from network failures.

Do not sacrifice these priorities for decorative effects.

## 15. Mandatory performance audit

Before implementing optimisations, inspect the existing:

- Gallery API.
- Pagination behaviour.
- Image upload pipeline.
- Image storage.
- Image URL construction.
- Thumbnail availability.
- Image transformation services.
- CDN configuration where available.
- Cache headers.
- Image formats.
- Signed URL behaviour where applicable.
- Gallery component lifecycle.
- Existing image preloading.
- Tab switching behaviour.
- Photo viewer integration.

Determine whether the existing gallery is downloading:

- Original photographs.
- Resized photographs.
- Dedicated thumbnails.
- Appropriate responsive variants.

Measure the current network behaviour before making changes.

Record:

- Number of initial image requests.
- Initial transferred image bytes.
- Typical thumbnail dimensions.
- Typical thumbnail transfer size.
- Time until the first visible photograph.
- Time until the first visible row.
- Time until visible thumbnails finish loading.
- Repeated requests during navigation.
- API request frequency.
- Layout shifts during loading.

Use the existing architecture to determine the most effective
optimisation strategy.

Do not assume that performance issues originate exclusively
from the frontend.

## 16. Dedicated thumbnail delivery — P0

The Gallery grid should use appropriately sized image variants.

Do not routinely download original multi-megabyte photographs
to display small gallery thumbnails.

Preferred image variants:

| Usage | Suggested dimensions |
|---|---|
| Small grid thumbnail | 256px |
| Standard grid thumbnail | 384px |
| High-density grid thumbnail | 512px |
| Photo viewer | Existing appropriate larger variant |
| Original download | Original resolution |

Select dimensions based on actual rendered width and device
pixel density.

Avoid unnecessarily oversized variants.

Prefer existing thumbnail generation or image transformation
capabilities.

Use modern image formats such as WebP or AVIF where supported
with appropriate compatibility handling.

Target an average thumbnail size of approximately 20–60KB
where practical without visibly degrading image quality.

Do not unnecessarily upscale small source images.

Do not destructively compress or overwrite original photographs.

If the backend does not provide thumbnail variants:

- Investigate existing authorised transformation capabilities.
- Identify the minimum architecture changes required.
- Implement available frontend optimisations independently.
- Clearly document any remaining backend dependency.

Do not claim that resizing a downloaded original using CSS
reduces the network transfer size.

Do not use client-side resizing of already downloaded originals
as a substitute for thumbnail delivery.

Do not introduce new paid infrastructure or deploy production
infrastructure without authorisation.

## 17. Responsive image delivery — P0

Use native responsive image capabilities where appropriate.

Consider:

- srcset
- sizes
- Explicit image dimensions
- Aspect-ratio reservation
- decoding="async"
- Native lazy loading
- Image fetch priority

Ensure image selection accurately reflects the rendered
grid dimensions.

Validate the actual selected network resource using browser
developer tooling.

Do not mark every image as high priority.

Do not mark every initially visible image as lazy.

Avoid downloading multiple variants of the same image
unnecessarily.

## 18. Viewport-based loading — P0

Prioritise image requests according to visibility.

### Tier 1 — Immediately visible

- Begin loading promptly.
- Prioritise the first visible row where appropriate.
- Avoid unnecessary delays caused by scroll observers.

### Tier 2 — Near viewport

- Load images approximately one or two rows ahead.
- Adjust the prefetch distance using measured behaviour.
- Avoid excessive speculative downloads.

### Tier 3 — Distant photographs

- Defer until the user approaches them.
- Do not eagerly fetch the entire album.

Evaluate native lazy loading and IntersectionObserver against
the current implementation.

Choose the simplest approach that achieves the measured
performance objectives.

Avoid redundant or competing lazy-loading mechanisms.

When users scroll rapidly, avoid allowing distant image requests
to monopolise available network capacity.

## 19. Progressive pagination — P0

Preserve the existing backend pagination contract.

Avoid fetching the entire gallery on initial load.

Optimise the initial page size based on:

- Visible grid capacity.
- API response cost.
- Thumbnail size.
- Observed network conditions.

Where configurable, evaluate initial batches of approximately
12–18 records.

Use incremental retrieval before guests reach the end of
currently loaded photographs.

Requirements:

- Prevent duplicate pagination requests.
- Prevent duplicate gallery items.
- Preserve existing item ordering.
- Handle new uploads during browsing.
- Prevent stale responses from overwriting newer results.
- Preserve existing records during incremental loading.
- Avoid infinite requests when no more records exist.
- Provide retry behaviour when pagination fails.

Use existing cursor-based pagination where available.

Do not change API contracts unnecessarily.

Ensure metadata retrieval does not automatically trigger
downloads of every returned image.

Provide an accessible manual loading fallback where necessary.

## 20. Image caching and request deduplication — P0

Review browser and application caching behaviour.

Avoid unnecessary image downloads when:

- Switching between Gallery tabs.
- Opening a photograph and returning.
- Navigating between Gallery and Home.
- Toggling favourites.
- Reapplying identical filters.
- Re-rendering existing gallery items.

Use stable record identifiers and image URLs where compatible
with existing access controls.

Avoid generating unnecessary cache-busting parameters.

Respect existing signed URL expiration and authorisation rules.

Do not introduce unrestricted public caching for protected media.

Deduplicate identical in-flight requests.

Preserve existing cached results where appropriate.

Avoid recreating the entire grid when a single favourite
state changes.

## 21. Scroll position preservation — P1

Preserve the browsing experience when guests:

- Open and close the photo viewer.
- Navigate back from a photograph.
- Switch between Gallery tabs.
- Return from an existing contribution workflow.

Preserve previously loaded results and scroll position where
appropriate.

Avoid returning guests to the beginning of the gallery after
every interaction.

When filters change, reset the relevant result position
intentionally.

Ensure newly uploaded photographs do not unexpectedly move
the currently visible content while guests are browsing.

## 22. Memory and rendering performance — P1

Evaluate memory consumption with large galleries.

Test at least:

- 30 photographs.
- 100 photographs.
- 300 photographs.
- 1,000 photographs using safe fixtures.

Look for:

- Excessive DOM growth.
- Retained image references.
- Unreleased object URLs.
- Duplicate event listeners.
- Unnecessary component re-renders.
- Layout thrashing.
- Large decoded image memory.
- Expensive scroll handlers.
- Excessive animation overhead.

Introduce grid virtualisation only if profiling demonstrates
a meaningful need.

If virtualisation is required, preserve:

- Scroll restoration.
- Keyboard accessibility.
- Favourite states.
- Image ordering.
- Existing viewer behaviour.
- Stable grid dimensions.

Avoid unnecessary architectural complexity.

## 23. Network resilience

Test slow and interrupted connections.

The Gallery should:

- Remain interactive during loading.
- Preserve already loaded photographs.
- Recover from failed image requests.
- Recover from API failures.
- Avoid unbounded automatic retries.
- Avoid repeatedly downloading failed resources.
- Correctly handle expired image URLs.
- Avoid infinite skeleton states.

Use bounded retry behaviour.

Prefer user-initiated retries after persistent failures.

## 24. Photo viewer integration

Preserve the existing photograph viewer.

Avoid downloading full-resolution photographs before the
user opens the viewer, except for measured and justified
existing behaviour.

When a photo is opened:

- Reuse the available thumbnail as an immediate preview
  where supported.
- Load the appropriate larger variant on demand.
- Preserve existing download functionality.
- Avoid unnecessary adjacent full-resolution preloading.

Do not redesign the viewer in this task.

---

# PART C — VALIDATION

## 25. Performance testing

Delegate performance testing to the QA agent.

Capture comparable measurements before and after implementation.

Use consistent fixtures, viewport, browser, network conditions
and CPU settings.

Test:

- Cold cache.
- Warm cache.
- Normal network.
- Throttled mobile network.
- Slow mobile network.
- Rapid scrolling.
- Repeated tab switching.
- Opening and closing photographs.
- Filtering during active loading.
- Individual thumbnail failure.
- Pagination failure.

Use at least three comparable runs for important timing metrics
and report the median.

Capture browser network evidence where supported.

### Initial performance targets

Treat these as engineering targets to evaluate against actual
infrastructure and image availability.

| Metric | Target |
|---|---|
| Initial grid original image requests | 0 |
| Average thumbnail size | 20–60KB |
| Initial visible thumbnail payload | Below 600KB |
| First visible photo on simulated Fast 4G | Within 1.5s |
| First visible row on simulated Fast 4G | Within 2s |
| Visible thumbnails on simulated Fast 4G | Within 3s |
| Cumulative layout shift | Below 0.1 |
| Duplicate concurrent gallery requests | 0 |
| Unnecessary full-resolution preloads | 0 |

Define initial visible thumbnail payload as the transferred
bytes for photographs in the initial viewport.

Separately report near-viewport prefetch traffic.

Measure timings from Gallery navigation to visually rendered
photographs, not merely completed API responses.

Document the actual throttling parameters used.

Where targets cannot be achieved, report:

- Actual measurements.
- Bottleneck.
- Improvements implemented.
- Remaining dependencies.
- Recommended next action.

Never fabricate performance results.

## 26. Visual acceptance criteria

The Gallery must:

- Match the approved Home V2 design language.
- Feel visually lighter than Home.
- Prioritise guest photographs.
- Retain a compact wedding identity.
- Display a consistent three-column mobile grid.
- Maintain readable navigation and controls.
- Avoid visual layout shifts.
- Maintain smooth progressive loading.
- Ensure filters are usable with large contributor lists.
- Preserve the existing contribution workflows.
- Preserve all privacy and favourite behaviour.

## 27. Additional handoff requirements

Provide:

- Before and after screenshots.
- Before and after performance measurements.
- Network request comparison.
- Thumbnail dimension and transfer-size analysis.
- Caching behaviour findings.
- Gallery performance bottlenecks.
- Implemented optimisations.
- Remaining backend or infrastructure dependencies.
- Functional regression results.
- Recommended future improvements.

Clearly distinguish measured results from estimates.