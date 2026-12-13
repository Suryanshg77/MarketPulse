"use client";

import { useEffect, useState } from "react";
import { BusinessCase } from "@/lib/types";
import { CheckCircle2, RotateCcw } from "lucide-react";

interface SettingsViewProps {
  cases: BusinessCase[];
  onResetWorkspace: () => void;
}

export default function SettingsView({
  cases,
  onResetWorkspace
}: SettingsViewProps) {
  const [backendStatus, setBackendStatus] = useState<string>("Checking...");

  useEffect(() => {
    fetch("/api/cases")
      .then((r) => r.json())
      .then((d) =>
        setBackendStatus(
          d.storageMode === "supabase_postgres"
            ? "PostgreSQL / Supabase Connected"
            : "Local Browser Persistence Active (Configure .env for Supabase)"
        )
      )
      .catch(() => setBackendStatus("Local Browser Persistence Active"));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="border-b border-line pb-4">
          <h1 className="text-xl font-bold text-navy">
            Platform Settings & Persistence
          </h1>
          <p className="text-xs text-subink mt-1">
            Inspect storage configuration, optional API integrations, and workspace backups.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-canvas border border-line rounded-lg p-4 space-y-2">
            <div className="font-bold text-navy flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand" />
              Case Storage & Database Status
            </div>
            <p className="text-ink">{backendStatus}</p>
            <p className="text-subink">
              Saved cases in workspace: <strong>{cases.length}</strong>. Relational migration schema is located at <code>supabase/migrations/001_initial_schema.sql</code>.
            </p>
          </div>

          <div className="bg-canvas border border-line rounded-lg p-4 space-y-2">
            <div className="font-bold text-navy">
              Environment Variables & Security
            </div>
            <p className="text-subink">
              External keys (<code>OPENAI_API_KEY</code>, <code>DATA_GOV_IN_API_KEY</code>, <code>SUPABASE_SERVICE_ROLE_KEY</code>) are read exclusively in server-side API routes and never exposed in client bundles.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-line flex items-center justify-between">
          <div className="text-xs text-subink">
            Restore initial FreshCart India demonstration case and baseline evidence records.
          </div>
          <button
            type="button"
            onClick={onResetWorkspace}
            className="inline-flex items-center gap-1.5 bg-white hover:bg-rose-50 border border-line text-rose-700 text-xs font-semibold px-3.5 py-2 rounded-md"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Workspace
          </button>
        </div>
      </div>
    </div>
  );
}