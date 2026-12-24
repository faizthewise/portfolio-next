# My album · Personal wedding photos

Use this brief alongside the existing wedding workflow, design, development and QA guides. The approved Home V2 implementation is the visual reference. Inspect the current Gallery and reuse its working components and image delivery improvements where present. Verify what actually shipped.

## Guest experience

A guest returning from the camera should be able to find the photo they just shared, check an unfinished upload and take another photo. Keep their photos central. Use the existing album membership rules and visibility settings. Avoid implying that shared photos are private.

Scope includes the My album screen, Photos and Uploads tabs, navigation state and transitions into existing flows. Preserve the viewer, camera, upload pipeline, guest identity, quota rules, favourites, routes and APIs. Avoid unrelated changes to Home or Gallery.

## Inspect before editing

- Trace the avatar action, guest identity, photo query, count source, quota calculation, upload states and controls. Identify which state survives navigation and refresh.
- The supplied screenshot shows Photos only. Inspect Uploads in the app and capture its baseline. Adapt the guidance below to its actual purpose. Preserve supported actions and accurate labels.
- Capture before screenshots and image-loading measurements on the same local fixtures used for final QA. Do not submit test photos to the live wedding.

## Screen composition

1. **My album** in the approved editorial serif, 28–32px. Keep the current guest initial on the right in a 40–44px powder-blue circle with slate text and a fine champagne outline. Preserve its existing interaction and accessible name. Use the existing fallback for unknown guests. Remove the generic subtitle. Avoid a second wedding masthead.
2. **Your camera** and the live remaining-shot count on one row. Use Home V2’s slim film indicator and colours directly on ivory. Remove the large pink panel. Use the same source of truth as Home. Do not infer remaining shots from the number of shared photos.
3. **Take a photo** and **Upload photos** side by side. Use the approved slate songket treatment on the camera button and mist blue on the upload button. Keep the woven detail at the edges. Aim for 48px height and a 10px gap. Stack on narrow screens or at enlarged text sizes if required. Check each action’s eligibility separately at zero shots.
4. **Photos** and **Uploads** as equal-width tabs. Follow Gallery’s tab treatment, with a slate underline, visible focus and programmatic selected state. Keep only the tabs sticky if useful. Let the header and camera scroll away. When supported, show a count of items needing attention beside Uploads. Provide a text equivalent and never count completed items as failures.
5. **Photos** starts with a single compact line such as “13 shared photos” when an accurate total exists. Drop the redundant “Your memories” heading. If only the loaded count is known, omit the total. Use correct singular wording. Preserve existing ordering and distinguish separate captures even when they look alike.
6. Reuse approved bottom navigation with My album active. Keep the final row and all upload actions reachable above the safe area.

Use 16px mobile gutters and 12–20px spacing between related blocks. At 390 × 844 and default text size, aim for the grid to begin within the first 300 CSS pixels and show three complete rows. Maintain readability at 320px and enlarged text. Use existing assets only. No image generation, new decorative downloads or artwork placeholders.

## Photos

- Use three square columns, 3–4px gaps and 6–8px corners on phones. Reserve dimensions before images arrive. Preserve uncropped originals in the viewer. Reuse Gallery tiles and favourites if already implemented.
- Reduce the visual weight of the dark heart circles. Prefer a 26–30px visible control with at least a 44px effective target. Maintain contrast on light and dark photos. Tapping the heart must not open the photo. Keep favourite state consistent with Gallery and roll back failed changes.
- Return from the viewer to the same photo, scroll position and tab. Keep existing items visible during refresh. Reconcile new uploads by stable ID without duplicate rows, double counting or unexpected scroll jumps.
- While loading, use reserved square placeholders. A failed thumbnail has an individual retry. A failed list request has a separate retry and keeps available photos visible.
- If no photos are shared, use “Your first photo starts here” and “Take a photo or upload one from your phone.” Keep existing actions visible without duplicating them. If uploads are pending, prioritise a link to Uploads instead. Adapt the message to available actions.

## Uploads

- If Uploads tracks transfers, use compact rows with a small thumbnail, readable status and any supported action. Use real states such as Waiting, Uploading, Shared or Upload failed only when supported. Show percentages only from measured progress. Never imply completion until confirmed.
- Surface failures clearly. Keep the existing retry, cancel or remove semantics. Do not invent controls, silently retry non-idempotent submissions or restart a transfer on tab changes. If Uploads is a history or collection instead, keep those semantics and style its existing content consistently.
- Preserve in-flight work when switching tabs. Keep failed items distinct from shared photos. Show a relevant empty state only once the data is resolved. Do not promise that unsent files survive refresh unless verified.

## Image performance and verification

Measure both direct My album entry and Gallery → My album with overlapping photos. Inspect the actual network resources, including thumbnails used in Uploads. Reuse the existing media delivery path, stable IDs and authorised caching. Scope cached album data to the event and guest. Check identity changes do not show another guest’s personal list.

- Prefer responsive thumbnail variants sized for actual tile width and device pixel ratio. Target zero full-resolution originals in the grid when variants exist. If only originals are served, report the limitation and the smallest required delivery change. CSS resizing does not reduce transfer bytes.
- Request visible thumbnails promptly. Defer distant rows and avoid bulk prefetch. Do not download inactive tab media simply to calculate a badge. Preserve supported pagination, deduplicate in-flight requests and ignore stale results after guest or route changes.
- Avoid rebuilding the grid for one favourite or upload update. Do not refetch all photos on every tab switch. Release temporary preview URLs when no longer needed. Respect expiry and privacy rules.
- Compare three runs before and after under identical documented mobile throttling with cold and warm caches. Report medians for first visible row rendered, initial viewport image bytes and request count. Report original downloads, repeated transfers on return and layout movement. Distinguish cached requests from actual transfers.
- Exercise empty, one-photo, 13-photo and large fixture albums. Check zero/one/many shots, failed images, slow uploads, failed retry, completion while viewing Photos, rapid tab changes and viewer return. Test supported states only. Check 320px, 390px and 430px phone widths, enlarged text, bottom safe areas and WebKit where available.
- Provide comparable before/after screenshots of Photos and Uploads, network evidence, regression results and unverified cases. The lead reviews the diff, screenshots and evidence. No deployment.
