"use client";

import { CityCoverageStatus, VerificationLabel } from "@/lib/types";

export function EvidenceBadge({ status }: { status: VerificationLabel }) {
  const styles: Record<VerificationLabel, string> = {
    "VERIFIED FACT": "bg-ice text-navy border-brand/30",
    "VERIFIED FILING": "bg-ice text-navy border-brand/40",
    "SOURCED OBSERVATION": "bg-sky-50 text-sky-900 border-brand/25",
    "USER INPUT": "bg-slate-100 text-ink border-line",
    ASSUMPTION: "bg-amber-50 text-amber-900 border-warn/40",
    "UNVERIFIED HYPOTHESIS": "bg-orange-50 text-orange-950 border-warn/60",
    "CALCULATED": "bg-blue-50 text-brand border-brand/25",
    "MODELLED": "bg-sky-50 text-sky-900 border-brand/30",
    "STALE DATA": "bg-rose-50 text-rose-800 border-rose-200"
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide border ${
        styles[status] || "bg-slate-100 text-ink border-line"
      }`}
    >
      {status}
    </span>
  );
}

export function CoverageBadge({ status }: { status: CityCoverageStatus }) {
  const styles: Record<CityCoverageStatus, string> = {
    "Verified active": "bg-ice text-brand border-brand/30",
    Announced: "bg-sky-50 text-sky-900 border-sky-200",
    "Not confirmed": "bg-amber-50 text-amber-900 border-warn/40",
    "Not active": "bg-slate-100 text-subink border-line",
    Unknown: "bg-slate-50 text-subink border-line"
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${styles[status]}`}
    >
      {status}
    </span>
  );
}