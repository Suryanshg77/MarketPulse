"use client";

import { useState } from "react";
import { BusinessCase, NavModuleId } from "@/lib/types";
import {
  LayoutDashboard,
  Briefcase,
  PieChart,
  MapPin,
  Users,
  Calculator,
  GitBranch,
  FileCheck2,
  FileText,
  Database,
  Settings,
  Menu,
  X,
  Plus
} from "lucide-react";

export const NAV_ITEMS: { id: NavModuleId; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: "setup", label: "Opportunity Setup", icon: <Briefcase className="w-4 h-4" /> },
  { id: "sizing", label: "Market Sizing", icon: <PieChart className="w-4 h-4" /> },
  { id: "cities", label: "City Intelligence", icon: <MapPin className="w-4 h-4" /> },
  { id: "competitors", label: "Competitor Intelligence", icon: <Users className="w-4 h-4" /> },
  { id: "financial", label: "Financial Feasibility", icon: <Calculator className="w-4 h-4" /> },
  { id: "scenarios", label: "Scenario Analysis", icon: <GitBranch className="w-4 h-4" /> },
  { id: "recommendation", label: "Strategy Recommendation", icon: <FileCheck2 className="w-4 h-4" /> },
  { id: "reports", label: "Reports", icon: <FileText className="w-4 h-4" /> },
  { id: "sources", label: "Data Sources", icon: <Database className="w-4 h-4" /> },
  { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> }
];

interface ShellProps {
  activeNav: NavModuleId;
  onSelectNav: (id: NavModuleId) => void;
  cases: BusinessCase[];
  activeCase: BusinessCase;
  onSwitchCase: (id: string) => void;
  onCreateNewCase: () => void;
  children: React.ReactNode;
}

export default function Shell({
  activeNav,
  onSelectNav,
  cases,
  activeCase,
  onSwitchCase,
  onCreateNewCase,
  children
}: ShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="space-y-5">
        <div className="px-4 pt-5 pb-3 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-md bg-navy text-white font-bold text-xs flex items-center justify-center">
              MP
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-sm font-bold tracking-tight text-navy leading-none">
                  MARKETPULSE
                </span>
                <span className="text-[10px] font-normal text-subink whitespace-nowrap">
                  - by Suryansh
                </span>
              </div>
              <div className="text-[11px] text-subink mt-1">
                India Expansion Suite
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-subink hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="px-2.5 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium transition ${
                  active
                    ? "bg-ice text-brand font-semibold"
                    : "text-ink hover:bg-slate-100"
                }`}
              >
                <span className={active ? "text-brand" : "text-mutedblue"}>
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-line space-y-2">
        <div className="bg-canvas border border-line rounded-md p-2.5 text-[11px]">
          <div className="text-subink">Active Geography</div>
          <div className="font-semibold text-navy mt-0.5">
            {activeCase.targetGeography} ({activeCase.currency})
          </div>
        </div>
        <div className="flex items-center justify-between text-[11px] text-subink px-1">
          <span>Workspace</span>
          <span>suryansh</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-canvas">
      <aside className="no-print hidden lg:block w-[245px] shrink-0 bg-white border-r border-line fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-navy/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[245px] max-w-full bg-white h-full z-50 border-r border-line">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="flex-1 lg:pl-[245px] flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 bg-white border-b border-line px-4 lg:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded border border-line text-ink"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs text-subink hidden sm:inline">Case:</span>
              <select
                value={activeCase.id}
                onChange={(e) => onSwitchCase(e.target.value)}
                className="bg-canvas border border-line rounded-md px-2.5 py-1.5 text-xs font-semibold text-navy focus:outline-none focus:border-brand truncate max-w-[220px]"
              >
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.companyName} — {c.industry}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded bg-ice text-navy text-xs font-medium">
              ₹{activeCase.investmentBudgetCr} Cr · {activeCase.planningHorizonMonths}m
            </span>
            <button
              type="button"
              onClick={onCreateNewCase}
              className="inline-flex items-center gap-1.5 bg-brand hover:bg-navy text-white text-xs font-semibold px-3 py-1.5 rounded-md transition"
            >
              <Plus className="w-3.5 h-3.5" />
              New Analysis
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6">
          <div className="max-w-[1500px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}