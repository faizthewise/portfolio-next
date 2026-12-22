# Lower-tier QA assignment

Read the lead’s plan, design.md and the active page brief. Own test execution, evidence collection and retesting. Use local fixtures, mocks or a safe test environment. Keep production guest data untouched.

## Evidence

Capture the original and updated page with the same viewport and fixture. Include a 390 × 844 first screen and full page, a narrow phone, desktop and relevant state screenshots. Record browser, viewport, fixture and revision. Use synthetic or approved test content.

## Layout and accessibility

- Test 320 × 568, 360 × 800, 375 × 667, 390 × 844, 393 × 852, 430 × 932, 768 × 1024 and 1440 × 900 CSS pixels.
- Exercise Chromium and WebKit where available. Distinguish emulation from physical iPhone or Android checks.
- Verify first-screen action visibility against the page brief. Check calligraphy, arch alignment, wrapping, horizontal overflow, sticky navigation, safe areas and the last tappable item.
- Test keyboard order, visible focus, accessible names, text alternatives, 44px targets, reduced motion and 200% text enlargement. Check contrast of at least 4.5 to 1 for normal text and 3 to 1 for large text and essential interface graphics.
- Check slow image and font loading. Verify other routes retain their previous appearance.

## Home regression checks

- Open the QR landing route and refresh it. Verify the same guest state persists as before.
- Exercise full, partial, one and zero shots, plus loading and error states. Check the text against the indicator. Confirm upload availability follows the original rules.
- Test capture, permission denial, cancellation, upload selection and failure recovery where supported. Confirm no unexpected permission prompts on load.
- Open and return from Write a wish and Record a message. Verify visibility wording against real behaviour.
- Check empty, loading, error, single-item and populated gallery previews. Check View gallery, Gallery, My album, Home and browser Back.
- Capture evidence for quota exhaustion, empty gallery and any visual defects.

## Report

Run applicable repository lint, type checks, build and tests. Report each check as passed, failed or unverified with evidence. Include reproduction steps, expected and actual results for failures. Retest corrections and affected flows. Send the lead screenshots, commands, results and remaining gaps. Flag any physical-device behaviour that browser automation could not prove.
