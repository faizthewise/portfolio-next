# Lower-tier developer assignment

Read the lead’s plan, design.md and the active page brief. Own all implementation and subsequent fixes. Coordinate with QA so a baseline is available.

1. Trace existing handlers and state before changing the markup. Preserve guest identity, permission timing, camera, uploads, recording, wishes, quotas, refresh behaviour, routing and API contracts.
2. Follow repository conventions. Reuse existing dependencies and components. Scope new theme tokens and shared navigation variants to the active page until other pages are commissioned. Avoid global style leakage.
3. Build the composition in the page brief. Use scalable vector artwork for the arches and geometric motifs. Use original or appropriately licensed botanical artwork. Keep private reference photos out of production assets. Optimise illustrations and fonts. Reserve image dimensions to avoid layout jumps.
4. Use semantic controls, real text, visible keyboard focus and touch targets of at least 44 × 44 CSS pixels. Hide decorative artwork from assistive technology and prevent it from capturing taps. Make quota information available in text. Respect reduced motion and bottom safe areas.
5. Keep content usable when fonts fail, images load slowly, quotas are unavailable or text grows. Avoid fixed heights that clip content.
6. Return the changed files, rationale, asset sources, how to run the page, relevant test commands and known limitations to QA and the lead. Address review findings and return fixes for independent retesting.

Stay within page scope. Preserve backend logic and existing flows. Do not deploy or write test data to the live guestbook.
