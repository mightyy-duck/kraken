"use client";

import React, { useRef, useState } from "react";
import {
  Square,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  X,
  Terminal,
  Activity,
  Cpu,
} from "lucide-react";

// ✅ UNCOMMENT this in your project:
import { cn } from "@/utils/cn";

// --- Internal Toast Component ---
type ToastType = "success" | "error" | "warning" | "default";

interface ToastProps {
  message: string;
  type: ToastType;
  isVisible: boolean;
  onClose: () => void;
}

const Toast = ({ message, type, isVisible, onClose }: ToastProps) => {
  if (!isVisible) return null;

  const styles = {
    success:
      "bg-green-50 text-green-900 border-green-200 dark:bg-green-900/30 dark:text-green-100 dark:border-green-800",
    error:
      "bg-red-50 text-red-900 border-red-200 dark:bg-red-900/30 dark:text-red-100 dark:border-red-800",
    warning:
      "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-900/30 dark:text-amber-100 dark:border-amber-800",
    default:
      "bg-zinc-50 text-zinc-900 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700",
  };

  const icons = {
    success: (
      <CheckCircle2 className="text-green-600 dark:text-green-400" size={18} />
    ),
    error: <XCircle className="text-red-600 dark:text-red-400" size={18} />,
    warning: (
      <AlertTriangle className="text-amber-600 dark:text-amber-400" size={18} />
    ),
    default: (
      <Loader2
        className="text-zinc-600 animate-spin dark:text-zinc-400"
        size={18}
      />
    ),
  };

  return (
    <div
      className={cn(
        "fixed top-20 -right-20 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border px-4 py-3 shadow-xl backdrop-blur-sm transition-all duration-300 animate-in slide-in-from-bottom-5 fade-in",
        styles[type],
      )}
    >
      {icons[type]}
      <span className="text-sm font-medium">{message}</span>
      <button
        className="ml-2 rounded-full p-0.5 opacity-60 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
        onClick={onClose}
      >
        <X size={14} />
      </button>
    </div>
  );
};

// --- Custom UI Components ---
const Card = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800",
      className,
    )}
  >
    {children}
  </div>
);

const Button = ({
  children,
  onClick,
  disabled,
  className,
  variant = "primary",
  isLoading,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  variant?: "primary" | "danger" | "flat";
  isLoading?: boolean;
}) => {
  const baseStyles =
    "flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold transition-all active:scale-95 disabled:pointer-events-none disabled:opacity-70";

  const variants = {
    primary:
      "bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/30 dark:bg-blue-600 dark:hover:bg-blue-500",
    danger:
      "bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40",
    flat: "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100",
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], className)}
      disabled={disabled || isLoading}
      onClick={onClick}
    >
      {isLoading && variant === "primary" && (
        <Loader2 className="animate-spin" size={16} />
      )}
      {children}
    </button>
  );
};

// --- Simulated Log Logic ---
const LOG_MESSAGES = [
  "Allocating memory blocks...",
  "Connecting to secure cluster...",
  "Optimizing database shards...",
  "Encrypting payload stream...",
  "Syncing with remote nodes...",
  "Validating checksums...",
  "Finalizing batch process...",
];

// --- Main Page Component ---
export default function HeavyTaskPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);

  // Toast State
  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    isVisible: boolean;
  }>({
    message: "",
    type: "default",
    isVisible: false,
  });

  const controllerRef = useRef<AbortController | null>(null);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);

  // Helper to show toast with auto-dismiss
  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type, isVisible: true });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, isVisible: false }));
    }, 4000);
  };

  const startProcess = async () => {
    setIsLoading(true);
    setProgress(0);
    setLogs(["Initializing system core..."]);
    setToast((prev) => ({ ...prev, isVisible: false }));

    controllerRef.current = new AbortController();

    // Simulate Progress & Logs
    let step = 0;

    progressInterval.current = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.random() * 15;

        return next > 90 ? 90 : next; // Cap at 90% until done
      });

      if (Math.random() > 0.5) {
        setLogs((prev) => {
          const newLog = LOG_MESSAGES[step % LOG_MESSAGES.length];

          step++;

          return [...prev.slice(-4), newLog]; // Keep last 5 logs
        });
      }
    }, 800);

    try {
      // -- Simulate API Call --
      await new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(() => resolve(), 5000); // 5s duration

        controllerRef.current?.signal.addEventListener("abort", () => {
          clearTimeout(timeout);
          reject(new DOMException("Aborted", "AbortError"));
        });
      });
      // -----------------------

      setProgress(100);
      setLogs((prev) => [...prev, "Task completed successfully."]);
      showToast("Heavy task completed successfully!", "success");
    } catch (err: any) {
      if (err.name === "AbortError") {
        setLogs((prev) => [...prev, "Process aborted by user."]);
        showToast("Operation cancelled by user", "warning");
      } else {
        showToast("Connection failed. Please try again.", "error");
      }
    } finally {
      if (progressInterval.current) clearInterval(progressInterval.current);
      setIsLoading(false);
    }
  };

  const cancelProcess = () => {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-6 p-4 bg-zinc-50 dark:bg-zinc-800 font-sans selection:bg-blue-100 dark:selection:bg-blue-900">
      {/* Dynamic Background */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),rgba(255,255,255,0))] dark:bg-[radial-gradient(circle_at_50%_120%,rgba(60,60,80,0.5),rgba(0,0,0,0))]" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-zinc-300 to-transparent opacity-50 dark:via-zinc-700" />

      <Card className="w-full max-w-[420px] shadow-2xl shadow-zinc-400 dark:shadow-zinc-900 backdrop-blur-xl bg-white/80 dark:bg-zinc-900/80">
        <div className="flex flex-col p-1">
          {/* Header Section */}
          <div className="flex flex-col items-center gap-4 p-8 pb-6">
            <div className="relative">
              <div
                className={cn(
                  "flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-500",
                  isLoading
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-500/40 rotate-180 scale-110"
                    : "bg-gradient-to-br from-zinc-100 to-zinc-200 text-zinc-500 shadow-inner dark:from-zinc-800 dark:to-zinc-900 dark:text-zinc-400",
                )}
              >
                {isLoading ? (
                  <Activity className="animate-pulse" size={32} />
                ) : (
                  <Cpu size={32} />
                )}
              </div>
              {/* Status Dot */}
              <div
                className={cn(
                  "absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-white dark:border-zinc-900 transition-colors duration-300",
                  isLoading
                    ? "bg-green-500 animate-bounce"
                    : "bg-zinc-300 dark:bg-zinc-700",
                )}
              />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-2xl font-bold tracking-tight text-zinc-800 dark:text-zinc-100">
                System Processor
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Execute heavy server-side operations
              </p>
            </div>
          </div>

          {/* Progress Bar (Only visible when loading) */}
          <div
            className={cn(
              "mx-8 mb-6 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800 transition-all duration-500",
              isLoading ? "opacity-100" : "opacity-0 h-0 mb-0",
            )}
          >
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Action Area */}
          <div className="bg-zinc-50/50 p-6 pt-0 dark:bg-zinc-900/50">
            <div className="flex w-full shadow-sm rounded-xl overflow-hidden mb-4">
              <Button
                className={cn(
                  "flex-1 h-12 text-base",
                  isLoading ? "rounded-none" : "rounded-xl",
                )}
                isLoading={isLoading}
                variant="primary"
                onClick={startProcess}
              >
                {isLoading ? "Processing..." : "Start Computation"}
              </Button>

              {isLoading && (
                <Button
                  className="w-16 rounded-none border-l border-red-100 dark:border-red-900/30 animate-in fade-in slide-in-from-right-2 duration-200"
                  variant="danger"
                  onClick={cancelProcess}
                >
                  <Square fill="currentColor" size={18} />
                </Button>
              )}
            </div>

            {/* Terminal / Log Output */}
            <div
              className={cn(
                "relative overflow-hidden rounded-lg bg-zinc-900 text-xs font-mono text-zinc-400 transition-all duration-500 border border-zinc-800",
                isLoading || logs.length > 0
                  ? "h-fit max-h-80 opacity-100"
                  : "h-0 opacity-0 border-0",
              )}
            >
              <div className="absolute top-0 left-0 right-0 flex items-center justify-between bg-zinc-800/50 px-3 py-1.5 border-b border-zinc-800">
                <div className="flex items-center gap-1.5">
                  <Terminal size={10} />
                  <span className="uppercase tracking-wider text-[10px] font-bold">
                    Live Log
                  </span>
                </div>
                <div className="flex gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-red-500/50" />
                  <div className="h-1.5 w-1.5 rounded-full bg-yellow-500/50" />
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500/50" />
                </div>
              </div>
              <div className="p-3 pt-8 flex flex-col gap-1.5 h-fit overflow-y-auto custom-scrollbar">
                {logs.map((log, i) => (
                  <div
                    key={i}
                    className="flex gap-2 animate-in fade-in slide-in-from-left-1 duration-300"
                  >
                    <span className="text-zinc-600 select-none">{`>`}</span>
                    <span
                      className={cn(
                        i === logs.length - 1
                          ? "text-blue-400"
                          : "text-zinc-400",
                      )}
                    >
                      {log}
                    </span>
                  </div>
                ))}
                {isLoading && (
                  <span className="animate-pulse text-blue-500">_</span>
                )}
              </div>
            </div>

            {/* Status Footer */}
            <div className="mt-4 flex justify-between px-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                Network Status
              </span>
              <div className="flex items-center gap-1.5">
                <div
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isLoading ? "bg-green-500 animate-pulse" : "bg-zinc-300",
                  )}
                />
                <span
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-widest transition-colors duration-300",
                    isLoading
                      ? "text-green-600 dark:text-green-400"
                      : "text-zinc-400",
                  )}
                >
                  {isLoading ? "Connected" : "Standby"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      <Toast
        {...toast}
        onClose={() => setToast((prev) => ({ ...prev, isVisible: false }))}
      />
    </div>
  );
}
