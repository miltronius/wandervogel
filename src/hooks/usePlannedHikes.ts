import { useCallback, useState } from "react";
import type { PlannedHike } from "../types";

const STORAGE_KEY = "wandervogel.plannedHikes.v1";

function load(): PlannedHike[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PlannedHike[]) : [];
  } catch {
    return [];
  }
}

/** Returns false if the browser refuses to store the plans (quota exceeded, storage blocked). */
function persist(plans: PlannedHike[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
    return true;
  } catch {
    return false;
  }
}

export function usePlannedHikes() {
  const [plans, setPlans] = useState<PlannedHike[]>(() => load());

  // Only updates state once storage succeeded, so the list never shows a plan
  // that would be gone after a reload.
  const update = useCallback((next: PlannedHike[]): boolean => {
    if (!persist(next)) return false;
    setPlans(next);
    return true;
  }, []);

  const savePlan = useCallback(
    (plan: PlannedHike) => update([...plans.filter((p) => p.id !== plan.id), plan]),
    [plans, update],
  );

  const removePlan = useCallback((id: string) => update(plans.filter((p) => p.id !== id)), [plans, update]);

  return { plans, savePlan, removePlan };
}
