import { useEffect, useRef } from "react";

const KEY = "repsat:v1:graph";

function keptGraph(id: string): unknown {
  try {
    const kept = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as { id: string; graph: unknown } | null;
    return kept?.id === id ? kept.graph : null;
  } catch {
    return null;
  }
}

/**
 * The student's Desmos graph in one test or practice set. It lasts through a reload, or leaving and coming back,
 * in this browser tab only. A ref, not state: drawing on it re-renders nothing.
 */
export function useKeptGraph(id: string) {
  const graph = useRef<unknown>(undefined);
  if (graph.current === undefined) graph.current = keptGraph(id);

  useEffect(() => {
    const keep = () => {
      if (!graph.current) return;
      try {
        window.sessionStorage.setItem(KEY, JSON.stringify({ id, graph: graph.current }));
      } catch {
        // No room or no permission: the graph then lasts as long as the page
      }
    };
    window.addEventListener("pagehide", keep);
    return () => {
      window.removeEventListener("pagehide", keep);
      keep();
    };
  }, [id]);

  return graph;
}
