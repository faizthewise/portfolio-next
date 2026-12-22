# Wedding guestbook delivery workflow

The lead agent owns planning and final review only. The active page is the one named in the kickoff prompt. Read this file, design.md, the active page brief, development.md and qa.md. Paths are relative to docs/wedding/.

## Plan

1. Inspect repository guidance, routes, shared styles, actual page states, data sources and available scripts. Identify the components shared with other pages and record how to isolate the work.
2. Summarise the guest journey, proposed files, artwork approach, behaviour to preserve and evidence needed for acceptance. Record the real quota rules, including whether uploads consume shots. Resolve styling decisions using design.md and page-specific decisions using the active brief. Preserve existing behaviour if a visual example conflicts with the application.
3. Assign a lower-tier developer the plan, design.md, active brief and development.md. Assign a separate lower-tier QA agent the plan, design.md, active brief and qa.md. Give both the same baseline and any supplied visual references. Have QA capture the original page before edits or from the baseline revision.
4. Proceed through implementation and QA without pausing for routine approval. If delegation is unavailable, report the missing capability and provide ready-to-run assignments. Do not silently take over development or QA.

## Final review

Review the diff and QA evidence yourself. Compare before and after at the same viewport and data state. At phone size, check that the names are legible, the pelamin and songket are recognisable, and a guest can find the primary action immediately. Check the whole page for spacing, hierarchy, privacy wording and unintended changes to other routes.

Return each defect with a viewport, observed problem and expected result to the developer. Have QA retest the fix and relevant regressions. Repeat until acceptance or a documented blocker.

Hand off the changes, reusable components, before/after screenshots, test results, unresolved issues and unverified device behaviour. Distinguish verified results from assumptions. Leave deployment to the user unless separately authorised.
