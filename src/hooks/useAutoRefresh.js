// src/hooks/useAutoRefresh.js
import { useEffect, useRef, useCallback, useState } from "react";

/**
 * Polls `fetchFn` every `intervalMs`, plus exposes a manual `refresh()`.
 * Guards against overlapping calls (a slow request + a timer tick firing
 * at the same time) which is what usually causes a stale/late response
 * to clobber a newer one and surface a confusing error.
 *
 * - Initial mount + manual refresh() -> sets `refreshing = true` (show a spinner)
 * - Background 20s ticks -> silent, never touch `refreshing`, never throw visibly
 */
export function useAutoRefresh(fetchFn, intervalMs = 20000) {
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const inFlightRef = useRef(false);
  const fetchFnRef = useRef(fetchFn);
  fetchFnRef.current = fetchFn; // always call the latest closure, avoids stale deps

  const run = useCallback(async (isManual = false) => {
    if (inFlightRef.current) return; // skip if a call is already running
    inFlightRef.current = true;
    if (isManual) setRefreshing(true);
    try {
      await fetchFnRef.current();
      setLastUpdated(Date.now());
    } finally {
      inFlightRef.current = false;
      if (isManual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    run(true); // initial load shows a spinner
    const id = setInterval(() => run(false), intervalMs); // silent background ticks
    return () => clearInterval(id);
  }, [run, intervalMs]);

  return { refresh: () => run(true), refreshing, lastUpdated };
}