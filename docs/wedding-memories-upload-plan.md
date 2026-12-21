# Keep the page open during photo uploads

The guest’s page runs Firebase transfers. Local queue storage supports recovery after interruption. Closing the page can interrupt delivery.

1. Show a prominent, accessible upload screen from photo preparation through final confirmation. Tell guests to keep the tab open and avoid refreshing or closing it. Use real progress or phase information.
2. Prevent accidental dismissal and in-app navigation during active work. Request the browser’s native exit warning. The browser controls whether it appears and permits leaving.
3. Release the screen and guards on completion or failure. Keep offline and retry states actionable. Preserve camera drafts, voice controls and local recovery.
4. Test gallery selection, camera approval, retries, multiple photos, exit attempts and cleanup. Run regression checks and review the final diff.
