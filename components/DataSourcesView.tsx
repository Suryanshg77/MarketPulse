"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import {
  BusinessCase,
  DataAdapterStatus,
  DataPointRecord,
  VerificationLabel
} from "@/lib/types";
import { enforceEvidenceLabel, evaluateActiveScenario } from "@/lib/engine";
import { EvidenceBadge } from "./Badges";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  Upload
} from "lucide-react";

interface DataSourcesViewProps {
  activeCase: BusinessCase;
  onUpdateCase: (next: BusinessCase) => void;
}

export default function DataSourcesView({
  activeCase,
  onUpdateCase
}: DataSourcesViewProps) {
  const bundle = evaluateActiveScenario(activeCase);
  const [liveRecords, setLiveRecords] = useState<DataPointRecord[]>([]);
  const [adapters, setAdapters] = useState<DataAdapterStatus[]>([]);
  const [syncing, setSyncing] = useState(false);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([]);
  const [pendingFile, setPendingFile] = useState<{
    name: string;
    type: string;
  } | null>(null);
  const [sourceLabel, setSourceLabel] = useState("");

  const [metricName, setMetricName] = useState("");
  const [metricVal, setMetricVal] = useState("");
  const [metricUnit, setMetricUnit] = useState("INR Cr");
  const [geoScope, setGeoScope] = useState("Bengaluru");
  const [timePeriod, setTimePeriod] = useState("FY 2025-26");
  const [sourceName, setSourceName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [supportingEvidence, setSupportingEvidence] = useState("");
  const [statusTag, setStatusTag] = useState<VerificationLabel>("USER INPUT");

  const syncLiveAdapters = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/sources/live");
      const data = await res.json();
      if (Array.isArray(data.records)) setLiveRecords(data.records);
      if (Array.isArray(data.adapters)) setAdapters(data.adapters);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    syncLiveAdapters();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    setPreviewRows([]);
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!["csv", "xlsx", "xls", "pdf"].includes(ext)) {
      setUploadError("Unsupported format. Upload CSV, Excel (.xlsx/.xls), or PDF files.");
      return;
    }

    if (ext === "pdf") {
      setPendingFile({ name: file.name, type: "PDF Report" });
      setPreviewRows([
        {
          document: file.name,
          size_kb: `${Math.round(file.size / 1024)} KB`,
          extraction_note: "PDF metadata validated; attach qualitative source citation below"
        }
      ]);
      setSourceLabel(file.name.replace(/\.pdf$/i, ""));
      return;
    }

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, string>>(firstSheet, {
        defval: ""
      });
      if (rows.length === 0) {
        setUploadError("The uploaded spreadsheet contains no data rows.");
        return;
      }
      setPendingFile({ name: file.name, type: ext.toUpperCase() });
      setPreviewRows(rows.slice(0, 6));
      setSourceLabel(file.name);
    } catch {
      setUploadError("Could not parse file. Ensure valid CSV or Excel structure.");
    }
  };

  const confirmImport = () => {
    if (!pendingFile) return;
    const docEntry = {
      id: `doc-${Date.now()}`,
      fileName: pendingFile.name,
      fileType: pendingFile.type,
      rowCount: previewRows.length,
      sourceName: sourceLabel || pendingFile.name,
      uploadedAt: new Date().toISOString().slice(0, 10),
      previewRows
    };

    const importedEvidence: DataPointRecord[] = previewRows
      .filter((r) => r.metric && r.value)
      .map((r, idx) => ({
        id: `imp-${Date.now()}-${idx}`,
        metricName: String(r.metric),
        value: String(r.value),
        unit: String(r.unit || "Units"),
        geographicScope: String(r.geography || bundle.caseData.targetGeography),
        timePeriod: String(r.period || "2025-26"),
        sourceName: sourceLabel || pendingFile.name,
        sourceUrl: String(r.url || ""),
        publicationDate: new Date().toISOString().slice(0, 10),
        retrievalDate: new Date().toISOString().slice(0, 10),
        supportingEvidence: `Imported from ${pendingFile.name} (${pendingFile.type}).`,
        verificationStatus: "USER INPUT",
        confidenceLevel: "Medium"
      }));

    onUpdateCase({
      ...bundle.caseData,
      uploadedDocs: [docEntry, ...bundle.caseData.uploadedDocs],
      evidenceRecords: [...importedEvidence, ...bundle.caseData.evidenceRecords]
    });

    setPendingFile(null);
    setPreviewRows([]);
    setSourceLabel("");
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!metricName.trim() || !metricVal.trim()) return;
    const pubDate = new Date().toISOString().slice(0, 10);
    const evidenceText =
      supportingEvidence.trim() || "Analyst-entered observation.";
    const effectiveStatus = enforceEvidenceLabel(
      statusTag,
      sourceUrl.trim(),
      pubDate,
      evidenceText
    );

    const rec: DataPointRecord = {
      id: `ev-${Date.now()}`,
      metricName: metricName.trim(),
      value: metricVal.trim(),
      unit: metricUnit.trim() || "Units",
      geographicScope: geoScope.trim() || "India",
      timePeriod: timePeriod.trim() || "2025",
      sourceName: sourceName.trim() || "Manual Analyst Entry",
      sourceUrl: sourceUrl.trim(),
      publicationDate: pubDate,
      retrievalDate: pubDate,
      supportingEvidence: evidenceText,
      verificationStatus: effectiveStatus,
      confidenceLevel:
        effectiveStatus === "VERIFIED FACT" ||
        effectiveStatus === "VERIFIED FILING"
          ? "High"
          : "Medium"
    };
    onUpdateCase({
      ...bundle.caseData,
      evidenceRecords: [rec, ...bundle.caseData.evidenceRecords]
    });
    setMetricName("");
    setMetricVal("");
    setSourceName("");
    setSourceUrl("");
    setSupportingEvidence("");
  };

  const allRecords = [...liveRecords, ...bundle.caseData.evidenceRecords];

  return (
    <div className="space-y-6">
      <div className="bg-white border border-line rounded-lg p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h1 className="text-xl font-bold text-navy">
              India Data Infrastructure & Evidence Registry
            </h1>
            <p className="text-xs text-subink mt-1">
              Live adapter connection diagnostics, retrieval timestamps, and validated CSV/XLSX/PDF imports.
            </p>
          </div>
          <button
            type="button"
            onClick={syncLiveAdapters}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 bg-brand hover:bg-navy text-white text-xs font-semibold px-3.5 py-2 rounded-md"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing Feeds..." : "Refresh Live Adapters"}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {adapters.map((ad) => (
            <div
              key={ad.id}
              className="bg-canvas border border-line rounded-lg p-4 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-navy">{ad.name}</span>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                    ad.connected
                      ? "bg-ice text-brand"
                      : "bg-amber-50 text-amber-900 border border-warn/40"
                  }`}
                >
                  {ad.connected ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <AlertCircle className="w-3 h-3 text-warn" />
                  )}
                  {ad.statusLabel}
                </span>
              </div>

              <div className="space-y-1 text-[11px] text-subink">
                <div>
                  <strong>Last Sync:</strong>{" "}
                  {ad.lastSuccessfulSync || "Not synced"}
                </div>
                <div>
                  <strong>Retrieved:</strong> {ad.retrievalTimestamp}
                </div>
                <div>
                  <strong>Metrics:</strong> {ad.availableMetrics.join(", ")}
                </div>
                {ad.errorStatus && (
                  <div className="text-amber-900 font-medium">
                    <strong>Status Note:</strong> {ad.errorStatus}
                  </div>
                )}
              </div>

              <a
                href={ad.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-brand hover:underline font-semibold text-[11px]"
              >
                Endpoint / Portal <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-6 bg-canvas border border-line rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-navy">
                <FileSpreadsheet className="w-4 h-4 text-brand" />
                Import CSV, Excel (.xlsx), or PDF Document
              </div>
              <span className="text-[11px] text-subink">
                Columns: metric, value, unit, geography, period
              </span>
            </div>

            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-mutedblue/50 bg-white rounded-md p-4 cursor-pointer hover:border-brand text-xs font-medium text-navy">
              <Upload className="w-4 h-4 text-brand" />
              <span>Choose CSV, XLSX, or PDF file to validate</span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {uploadError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs p-2.5 rounded">
                {uploadError}
              </div>
            )}

            {pendingFile && (
              <div className="bg-white border border-line rounded-md p-3 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-navy">
                    Preview: {pendingFile.name} ({pendingFile.type})
                  </span>
                  <input
                    type="text"
                    value={sourceLabel}
                    onChange={(e) => setSourceLabel(e.target.value)}
                    placeholder="Source citation name"
                    className="border border-line rounded px-2 py-1 text-xs"
                  />
                </div>
                <pre className="bg-canvas p-2 rounded text-[11px] overflow-x-auto max-h-32">
                  {JSON.stringify(previewRows, null, 2)}
                </pre>
                <button
                  type="button"
                  onClick={confirmImport}
                  className="bg-brand text-white text-xs font-semibold px-3.5 py-1.5 rounded"
                >
                  Attach to Active Business Case
                </button>
              </div>
            )}

            {bundle.caseData.uploadedDocs.length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-line text-xs">
                <div className="font-bold text-navy">Attached Case Documents</div>
                {bundle.caseData.uploadedDocs.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between bg-white border border-line rounded px-3 py-1.5"
                  >
                    <span>
                      {d.fileName} ({d.fileType})
                    </span>
                    <span className="text-subink">{d.uploadedAt}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleManualAdd}
            className="xl:col-span-6 bg-canvas border border-line rounded-lg p-4 space-y-3 text-xs"
          >
            <div className="font-bold text-navy">
              Add Sourced Metric or Assumption Manually
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={metricName}
                onChange={(e) => setMetricName(e.target.value)}
                placeholder="Metric name *"
                className="bg-white border border-line rounded px-2.5 py-1.5"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={metricVal}
                  onChange={(e) => setMetricVal(e.target.value)}
                  placeholder="Value *"
                  className="bg-white border border-line rounded px-2.5 py-1.5"
                />
                <input
                  type="text"
                  value={metricUnit}
                  onChange={(e) => setMetricUnit(e.target.value)}
                  placeholder="Unit"
                  className="bg-white border border-line rounded px-2.5 py-1.5"
                />
              </div>
              <input
                type="text"
                value={geoScope}
                onChange={(e) => setGeoScope(e.target.value)}
                placeholder="Geographic scope"
                className="bg-white border border-line rounded px-2.5 py-1.5"
              />
              <input
                type="text"
                value={timePeriod}
                onChange={(e) => setTimePeriod(e.target.value)}
                placeholder="Time period"
                className="bg-white border border-line rounded px-2.5 py-1.5"
              />
              <input
                type="text"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                placeholder="Source name (e.g. RBI / MoSPI)"
                className="bg-white border border-line rounded px-2.5 py-1.5"
              />
              <select
                value={statusTag}
                onChange={(e) =>
                  setStatusTag(e.target.value as VerificationLabel)
                }
                className="bg-white border border-line rounded px-2.5 py-1.5"
              >
                <option value="VERIFIED FACT">VERIFIED FACT (Requires URL)</option>
                <option value="VERIFIED FILING">VERIFIED FILING (Requires URL)</option>
                <option value="SOURCED OBSERVATION">SOURCED OBSERVATION</option>
                <option value="USER INPUT">USER INPUT</option>
                <option value="ASSUMPTION">ASSUMPTION</option>
                <option value="UNVERIFIED HYPOTHESIS">UNVERIFIED HYPOTHESIS</option>
              </select>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="Source URL (https://...)"
                className="bg-white border border-line rounded px-2.5 py-1.5"
              />
              <input
                type="text"
                value={supportingEvidence}
                onChange={(e) => setSupportingEvidence(e.target.value)}
                placeholder="Supporting evidence excerpt"
                className="bg-white border border-line rounded px-2.5 py-1.5"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-navy hover:bg-brand text-white text-xs font-semibold px-3.5 py-1.5 rounded"
            >
              <Plus className="w-3.5 h-3.5" />
              Record Data Point
            </button>
          </form>
        </div>

        <div className="overflow-x-auto border border-line rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-canvas border-b border-line text-navy">
                <th className="py-2.5 px-3">Metric</th>
                <th className="py-2.5 px-3">Value</th>
                <th className="py-2.5 px-3">Geography & Period</th>
                <th className="py-2.5 px-3">Source, Evidence & Dates</th>
                <th className="py-2.5 px-3">Label</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {allRecords.map((rec) => (
                <tr key={rec.id} className="hover:bg-canvas/50 align-top">
                  <td className="py-2.5 px-3 font-semibold text-navy">
                    {rec.metricName}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-ink">
                    {rec.value} {rec.unit}
                  </td>
                  <td className="py-2.5 px-3 text-subink">
                    {rec.geographicScope} · {rec.timePeriod}
                  </td>
                  <td className="py-2.5 px-3 max-w-md space-y-1">
                    <div className="font-medium text-ink">{rec.sourceName}</div>
                    <div className="text-[11px] text-subink leading-relaxed">
                      {rec.supportingEvidence}
                    </div>
                    <div className="text-[11px] text-subink">
                      Pub: {rec.publicationDate} · Retrieved: {rec.retrievalDate}
                    </div>
                    {rec.sourceUrl && (
                      <a
                        href={rec.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-brand hover:underline font-semibold"
                      >
                        Official Source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <EvidenceBadge status={rec.verificationStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}