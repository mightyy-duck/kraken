"use client";

import { useEffect, useRef } from "react";
import {
  TrendingUp,
  Activity,
  ShieldCheck,
  AlertCircle,
  Clock,
  User,
  MoreHorizontal,
  Download,
} from "lucide-react";

import { useCapture } from "@/hooks/use-capture";
import { cn } from "@/utils/cn";

// --- Mock Data ---
const TRANSACTIONS = [
  {
    id: "TX-9821",
    user: "Alice Freeman",
    status: "Completed",
    amount: "$2,450.00",
    trend: "up",
    time: "2 mins ago",
  },
  {
    id: "TX-9822",
    user: "Bob Smith",
    status: "Processing",
    amount: "$850.00",
    trend: "neutral",
    time: "5 mins ago",
  },
  {
    id: "TX-9823",
    user: "Charlie Day",
    status: "Failed",
    amount: "$120.00",
    trend: "down",
    time: "12 mins ago",
  },
  {
    id: "TX-9824",
    user: "Dana White",
    status: "Completed",
    amount: "$3,200.00",
    trend: "up",
    time: "15 mins ago",
  },
];

const StatusBadge = ({ status }: { status: string }) => {
  const styles = {
    Completed: "bg-[#dcfce7] text-[#166534] border-[#bbf7d0]",
    Processing: "bg-[#fef9c3] text-[#854d0e] border-[#fde047]",
    Failed: "bg-[#fee2e2] text-[#991b1b] border-[#fecaca]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[status as keyof typeof styles],
      )}
    >
      <div
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          status === "Processing" ? "animate-pulse bg-current" : "bg-current",
        )}
      />
      {status}
    </span>
  );
};

export default function CapturePage() {
  // ✨ USE THE CUSTOM HOOK
  // Notice how clean this component is now!
  const captureRef = useRef<HTMLDivElement>(null);
  const { isCapturing, capture } = useCapture({
    fileName: "analytics-report",
    extension: "png",
    ref: captureRef,
  });

  // 🔌 CDN Loader (Preview only)
  useEffect(() => {
    // @ts-ignore
    // if (typeof window !== "undefined" && !window.html2canvas) {
    //   const script = document.createElement("script");
    //   script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
    //   script.async = true;
    //   document.body.appendChild(script);
    // }
  }, []);

  return (
    <div className="min-h-screen p-8 font-sans text-zinc-700 dark:text-zinc-300">
      <div ref={captureRef}>
        {/* --- CAPTURE TARGET --- */}
        {/* Page Header */}
        <div className="mx-auto mb-8 flex max-w-4xl items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Demo Report</h1>
            <p className="text-sm text-zinc-500">
              This page have no interaction.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              className="hover:cursor-pointer flex items-center gap-2 rounded-lg bg-zinc-700 px-4 py-2 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-700 "
              disabled={isCapturing}
              onClick={() =>
                capture({ extension: "svg", backgroundColor: "#6312e6de" })
              }
            >
              {isCapturing ? (
                <span className="animate-pulse">Capturing...</span>
              ) : (
                <>
                  <Download size={16} />
                  <span>SVG</span>
                </>
              )}
            </button>
            <button
              className="hover:cursor-pointer flex items-center gap-2 rounded-lg bg-zinc-700 px-4 py-2 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-700 "
              disabled={isCapturing}
              onClick={() =>
                capture({ extension: "jpeg", backgroundColor: "#e61512de" })
              }
            >
              {isCapturing ? (
                <span className="animate-pulse">Capturing...</span>
              ) : (
                <>
                  <Download size={16} />
                  <span>JPEG</span>
                </>
              )}
            </button>
            <button
              className="hover:cursor-pointer flex items-center gap-2 rounded-lg bg-zinc-700 px-4 py-2 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-700 "
              disabled={isCapturing}
              onClick={() => capture()}
            >
              {isCapturing ? (
                <span className="animate-pulse">Capturing...</span>
              ) : (
                <>
                  <Download size={16} />
                  <span>PNG</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-4xl overflow-hidden rounded-xl bg-zinc-100 shadow-sm  dark:bg-zinc-800">
          {/* Banner / Header of the Card */}
          <div className="border-b border-zinc-400 bg-zinc-200 p-6 dark:border-zinc-600 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500 dark:bg-indigo-400 text-zinc-100">
                  <Activity size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold">System Overview</h2>
                  <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                    <span className="flex items-center gap-1">
                      <Clock size={10} /> Live Data
                    </span>
                    <span>•</span>
                    <span>Last updated: Just now</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold tabular-nums">98.4%</div>
                <div className="text-xs font-medium text-[#16a34a]">
                  ▲ 2.1% vs last week
                </div>
              </div>
            </div>
          </div>

          {/* Dashboard Grid */}
          <div className="grid grid-cols-3 divide-x divide-zinc-300 border-b border-zinc-300 dark:divide-zinc-600 dark:border-zinc-600">
            {/* Stat 1 */}
            <div className="p-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-400">
                  Total Revenue
                </span>
                <TrendingUp className="text-[#16a34a]" size={16} />
              </div>
              <div className="text-2xl font-bold text-zinc-600 dark:text-zinc-300">
                $45,231
              </div>
            </div>
            {/* Stat 2 */}
            <div className="p-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-400">
                  Active Users
                </span>
                <User className="text-[#2563eb]" size={16} />
              </div>
              <div className="text-2xl font-bold text-zinc-600 dark:text-zinc-300">
                1,204
              </div>
            </div>
            {/* Stat 3 */}
            <div className="p-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-400">
                  Security Score
                </span>
                <ShieldCheck className="text-[#9333ea]" size={16} />
              </div>
              <div className="text-2xl font-bold text-zinc-600 dark:text-zinc-300">
                A+
              </div>
            </div>
          </div>

          {/* Table Section */}
          <div className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
                Recent Transactions
              </h3>
              <button className="rounded p-1 bg-zinc-200 dark:bg-zinc-900 hover:cursor-pointer hover:scale-110">
                <MoreHorizontal className="text-zinc-400" size={16} />
              </button>
            </div>

            <div className="overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-600">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-200 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400">
                  <tr>
                    <th className="px-4 py-3 font-medium">Transaction ID</th>
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 bg-zinc-100 dark:bg-zinc-800">
                  {TRANSACTIONS.map((tx) => (
                    <tr
                      key={tx.id}
                      className="group hover:bg-zinc-500/40 hover:cursor-pointer"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-zinc-600 dark:text-zinc-200">
                        {tx.id}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-medium text-zinc-600 dark:text-zinc-200">
                            {tx.user}
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            {tx.time}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-zinc-600 dark:text-zinc-300">
                        {tx.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer of Card */}
            <div className="mt-6 flex items-center gap-2 rounded-md bg-sky-200 dark:bg-sky-100 p-3 text-xs text-blue-600">
              <AlertCircle size={14} />
              <span>
                <strong>Note:</strong> This report includes static data for
                exporting HTML to Image testing.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
