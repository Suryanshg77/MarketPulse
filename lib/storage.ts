import { BusinessCase } from "./types";
import { createDefaultCase } from "./data";
import { normalizeBusinessCase } from "./engine";

const STORAGE_KEY = "marketpulse_cases_v2";
const LEGACY_KEY = "marketpulse_cases_v1";

export function loadCasesFromStorage(): {
  cases: BusinessCase[];
  migrationNotice: string | null;
} {
  if (typeof window === "undefined") {
    return { cases: [createDefaultCase()], migrationNotice: null };
  }
  try {
    const rawV2 = window.localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      if (Array.isArray(parsed) && parsed.length > 0) {
        let notice: string | null = null;
        const cleaned = parsed.map((item) => {
          const res = normalizeBusinessCase(item);
          if (res.warning) notice = res.warning;
          return res.normalized;
        });
        return { cases: cleaned, migrationNotice: notice };
      }
    }

    const rawLegacy = window.localStorage.getItem(LEGACY_KEY);
    if (rawLegacy) {
      const parsedLegacy = JSON.parse(rawLegacy);
      if (Array.isArray(parsedLegacy) && parsedLegacy.length > 0) {
        const migrated = parsedLegacy.map(
          (item) => normalizeBusinessCase(item).normalized
        );
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return {
          cases: migrated,
          migrationNotice:
            "Migrated saved workspace to unified scenario schema and archived legacy unversioned reports."
        };
      }
    }

    const initial = [createDefaultCase()];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    return { cases: initial, migrationNotice: null };
  } catch {
    const fallback = [createDefaultCase()];
    return {
      cases: fallback,
      migrationNotice:
        "Recovered from corrupted local storage state using baseline FreshCart case."
    };
  }
}

export function saveCasesToStorage(cases: BusinessCase[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
  } catch {
    // Ignore storage quota warnings
  }
}