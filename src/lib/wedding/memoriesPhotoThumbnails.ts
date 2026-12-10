import { useEffect, useRef, useState } from "react";
import {
  getStyledPhotoAsset,
  getStyledPhotoKey,
  isMissingPhotoObject,
  type SharedPhotoAssetRequest,
  type StyledPhotoAsset,
} from "./memoriesPhotoAssets";

type ThumbnailResult =
  | { status: "ready"; asset: StyledPhotoAsset }
  | { status: "missing" | "error" };

const workers = 3;

export function usePhotoThumbnails(requests: SharedPhotoAssetRequest[]) {
  const [results, setResults] = useState<ReadonlyMap<string, ThumbnailResult>>(
    () => new Map()
  );
  const latestResults = useRef(results);
  const [attempt, setAttempt] = useState(0);

  // Firestore can emit identical rows again as snapshot metadata changes.
  const entries = requests.map((request) => ({
    key: getStyledPhotoKey(request, "thumbnail"),
    request,
  }));
  const latestEntries = useRef(entries);
  latestEntries.current = entries;
  const signature = JSON.stringify(entries.map(({ key }) => key));

  useEffect(() => {
    const entries = latestEntries.current;
    if (!entries.length) return;

    const retained = new Map<string, ThumbnailResult>();
    for (const { key } of entries) {
      const result = latestResults.current.get(key);
      if (result) retained.set(key, result);
    }
    if (retained.size !== latestResults.current.size) {
      latestResults.current = retained;
      setResults(retained);
    }

    const pending = entries.filter(({ key }) => !retained.has(key));
    let active = true;
    let next = 0;

    async function prepare() {
      while (active && next < pending.length) {
        const { key, request } = pending[next++];
        let result: ThumbnailResult;
        try {
          const asset = await getStyledPhotoAsset(request, "thumbnail");
          result = { status: "ready", asset };
        } catch (error) {
          result = {
            status: isMissingPhotoObject(error) ? "missing" : "error",
          };
        }
        if (!active) return;
        const verified = new Map(latestResults.current).set(key, result);
        latestResults.current = verified;
        setResults(verified);
      }
    }

    for (let worker = 0; worker < Math.min(workers, pending.length); worker++) {
      void prepare();
    }
    return () => {
      active = false;
    };
  }, [signature, attempt]);

  function retry() {
    const verified = new Map(
      Array.from(latestResults.current).filter(
        ([, result]) => result.status !== "error"
      )
    );
    latestResults.current = verified;
    setResults(verified);
    setAttempt((current) => current + 1);
  }

  return {
    results,
    checking: entries.some(({ key }) => !results.has(key)),
    failed: entries.some(({ key }) => results.get(key)?.status === "error"),
    retry,
  };
}
