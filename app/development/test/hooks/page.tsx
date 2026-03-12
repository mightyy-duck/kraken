"use client";
import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
  memo,
} from "react";
import {
  Zap,
  ZapOff,
  Activity,
  RefreshCw,
  Waves,
  Sparkles,
  Gauge,
  Info,
  Binary,
  CheckCircle2,
  Anchor,
  Target,
  MousePointer2,
  HardDrive,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { cn } from "@/utils/cn";

// --- Types ---
interface CalculationResult {
  result: string | number;
  time: string;
}

interface Toast {
  id: string;
  message: string;
  type: "success" | "warning" | "info";
}

// --- Utils ---
const findPrimes = (iterations: number): CalculationResult => {
  const start = typeof performance !== "undefined" ? performance.now() : 0;
  let count = 0;
  let num = 2;

  while (count < iterations) {
    let isPrime = true;

    for (let i = 2; i <= Math.sqrt(num); i++) {
      if (num % i === 0) {
        isPrime = false;
        break;
      }
    }
    if (isPrime) count++;
    num++;
  }
  const end = typeof performance !== "undefined" ? performance.now() : 0;

  return { result: num - 1, time: (end - start).toFixed(2) };
};

// --- Sub-Components for useCallback Lab ---
// React.memo prevents the component from re-rendering unless its props change.
const ExpensiveChild = memo(
  ({
    onClick,
    label,
    renderLog,
  }: {
    onClick: () => void;
    label: string;
    renderLog: React.MutableRefObject<number>;
  }) => {
    renderLog.current++;

    return (
      <motion.div
        animate={{ scale: 1, opacity: 1 }}
        className="p-8 bg-white border-2 border-zinc-100 rounded-lg flex flex-col items-center gap-6 shadow-xl shadow-zinc-200/50 dark:shadow-zinc-400"
        initial={{ scale: 0.9, opacity: 0 }}
      >
        <div className="flex items-center gap-2 px-4 py-1.5 bg-indigo-50 rounded-full text-indigo-600">
          <Activity className="animate-pulse" size={14} />
          <span className="text-[10px] font-black uppercase tracking-widest">
            Memoized Component
          </span>
        </div>

        <div className="text-center space-y-2">
          <p className="text-sm font-medium text-zinc-600">
            I only re-render if my props change.
          </p>
          <p className="text-xs text-zinc-400 italic">
            Try toggling the stabilizer and forcing a parent render!
          </p>
        </div>

        <button
          className="group relative px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-200 hover:bg-indigo-700 active:scale-95 !transition-all overflow-hidden"
          onClick={onClick}
        >
          <span className="relative z-10 flex items-center gap-2">
            <Target size={18} />
            {label}
          </span>
          <motion.div
            className="absolute inset-0 bg-white/20"
            initial={{ x: "-100%" }}
            transition={{ duration: 0.5 }}
            whileHover={{ x: "100%" }}
          />
        </button>

        <div className="flex flex-col items-center gap-1">
          <div className="text-[10px] font-black text-zinc-300 uppercase tracking-tighter">
            Instance Telemetry
          </div>
          <div className="px-4 py-1 bg-zinc-50 border border-zinc-100 rounded-xl text-xs font-mono font-bold text-zinc-500">
            Render ID: {renderLog.current}
          </div>
        </div>
      </motion.div>
    );
  },
);

ExpensiveChild.displayName = "ExpensiveChild";

// --- Main App ---
const App = () => {
  const [count, setCount] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<"memo" | "callback" | "ref">(
    "memo",
  );
  const [mounted, setMounted] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // -- useMemo State --
  const [memoComplexity, setMemoComplexity] = useState(35000);
  const [useMemoEnabled, setUseMemoEnabled] = useState(true);
  const [memoInput, setMemoInput] = useState("");
  const memoRenderCount = useRef(0);

  // -- useCallback State --
  const [callbackCount, setCallbackCount] = useState(0);
  const [useCallbackEnabled, setUseCallbackEnabled] = useState(true);
  const callbackChildRenders = useRef(0);

  // -- useRef State --
  const [refCount, setRefCount] = useState(0);
  const secretValueRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const addToast = (message: string, type: "success" | "warning" | "info") => {
    const id = Math.random().toString(36).substr(2, 9);

    setToasts((prev) => [...prev, { id, message, type }].slice(-3));
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      3000,
    );
  };

  // -- useMemo Logic --
  const heavyResultNoMemo =
    mounted && !useMemoEnabled && activeTab === "memo"
      ? findPrimes(memoComplexity)
      : { result: "---", time: "0.00" };
  const heavyResultWithMemo = useMemo(() => {
    if (!mounted || !useMemoEnabled || activeTab !== "memo")
      return { result: "---", time: "0.00" };
    addToast("useMemo: Cache generated", "success");

    return findPrimes(memoComplexity);
  }, [memoComplexity, useMemoEnabled, mounted, activeTab]);
  const activeMemoResult = useMemoEnabled
    ? heavyResultWithMemo
    : heavyResultNoMemo;

  const lastComplexityRef = useRef<number>(memoComplexity);
  const lastMemoStateRef = useRef<boolean>(useMemoEnabled);

  // -- useCallback Logic --
  const handleChildClick = useCallback(() => {
    addToast("useCallback: Referentially stable", "success");
  }, []);

  const handleChildClickNoMemo = () => {
    addToast("Callback: Created new identity", "warning");
  };

  // -- useRef Logic --
  const incrementSecret = () => {
    secretValueRef.current += 1;
    addToast(`useRef: Value = ${secretValueRef.current}`, "info");
  };

  const focusInput = () => {
    inputRef.current?.focus();
    addToast("useRef: Managed focus", "success");
  };

  if (mounted) memoRenderCount.current++;
  const isLagging = parseFloat(activeMemoResult.time) > 40;

  // Logic to detect if findPrimes was called
  useEffect(() => {
    if (!mounted) return;

    const complexityChanged = lastComplexityRef.current !== memoComplexity;
    const memoToggled = lastMemoStateRef.current !== useMemoEnabled;

    // findPrimes is called if:
    // 1. memo is disabled (it runs every render cycle)
    // 2. memo is enabled but complexity changed
    // 3. memo was just toggled
    if (!useMemoEnabled) {
      addToast(`Engine executed (Unoptimized: Every cycle)`, "warning");
    } else if (complexityChanged || memoToggled) {
      addToast(`Engine executed (Optimized: Deps changed)`, "success");
    }

    lastComplexityRef.current = memoComplexity;
    lastMemoStateRef.current = useMemoEnabled;
  }, [mounted, memoComplexity, useMemoEnabled, count, memoInput]);

  return (
    <div className="bg-zinc-100 dark:bg-zinc-900 p-4 md:p-12 font-sans text-zinc-900 selection:bg-indigo-100 overflow-x-hidden">
      {/* Toast System (HeroUI inspired) */}
      <div className="fixed top-8 right-8 z-[100] flex flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              animate={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }}
              className={`pointer-events-auto flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-xl ${
                t.type === "success"
                  ? "bg-emerald-600/90 border-emerald-400 text-white"
                  : t.type === "warning"
                    ? "bg-rose-600/90 border-rose-400 text-white"
                    : "bg-zinc-900/90 border-zinc-700 text-white"
              }`}
              exit={{
                opacity: 0,
                x: 20,
                scale: 0.9,
                transition: { duration: 0.2 },
              }}
              initial={{ opacity: 0, x: 50, scale: 0.9, filter: "blur(10px)" }}
            >
              <div className="p-1.5 bg-white/20 rounded-lg">
                {t.type === "success" ? (
                  <CheckCircle2 size={16} />
                ) : (
                  <Zap size={16} />
                )}
              </div>
              <span className="text-xs font-bold tracking-tight">
                {t.message}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-6xl mx-auto space-y-10">
        {/* Navigation / Header */}
        <motion.header
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-50 dark:bg-zinc-800 rounded-xl p-10 shadow-2xl shadow-zinc-200/50 dark:shadow-zinc-800 border border-zinc-100 dark:border-zinc-600 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
          initial={{ opacity: 0, y: -20 }}
        >
          <div className="flex items-center gap-6">
            <div className="p-5 bg-zinc-900 rounded-[1.5rem] text-white shadow-2xl shadow-zinc-300 dark:shadow-zinc-900">
              <Sparkles size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
                React Mastery
              </h1>
              <p className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] mt-1">
                Hook Performance Visualization
              </p>
            </div>
          </div>

          <nav className="flex bg-zinc-100/50 p-2 rounded-[2rem] border border-zinc-200/50">
            {[
              { id: "memo", label: "useMemo", icon: Zap },
              { id: "callback", label: "useCallback", icon: Anchor },
              { id: "ref", label: "useRef", icon: HardDrive },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`hover:cursor-pointer relative flex items-center gap-2 px-8 py-3.5 rounded-[1.5rem] text-xs font-black !transition-all !duration-300 ${
                  activeTab === tab.id
                    ? "text-indigo-600"
                    : "text-zinc-400 hover:text-zinc-600"
                }`}
                onClick={() => setActiveTab(tab.id as any)}
              >
                {activeTab === tab.id && (
                  <motion.div
                    className="absolute inset-0 bg-white shadow-md shadow-indigo-100 dark:shadow-indigo-900 rounded-[1.5rem]"
                    layoutId="activeTab"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <tab.icon size={16} />
                  {tab.label}
                </span>
              </button>
            ))}
          </nav>
        </motion.header>

        <AnimatePresence mode="wait">
          {/* TAB: useMemo */}
          {activeTab === "memo" && (
            <motion.div
              key="memo"
              animate={{ opacity: 1, x: 0 }}
              className="grid grid-cols-1"
              exit={{ opacity: 0, x: -30 }}
              initial={{ opacity: 0, x: 30 }}
            >
              <div className="lg:col-span-5 space-y-8">
                <div className="bg-white dark:bg-zinc-800 rounded-xl px-8 py-4 shadow-xl shadow-zinc-300 dark:shadow-zinc-950 border border-zinc-100 dark:border-zinc-600">
                  <h2 className="text-xs font-black text-zinc-700 dark:text-zinc-100 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
                    <Gauge className="text-indigo-500" size={18} />
                    Algorithm Control
                  </h2>

                  <div className="space-y-10">
                    {/* Optimization Toggle */}
                    <button
                      className={`relative w-full group overflow-hidden p-6 rounded-xl border-4 !transition-all !duration-500 ${
                        useMemoEnabled
                          ? "border-emerald-100 bg-emerald-50/50 dark:border-emerald-600 dark:bg-emerald-500/20"
                          : "border-rose-100 bg-rose-50/50"
                      }`}
                      onClick={() => setUseMemoEnabled(!useMemoEnabled)}
                    >
                      <div className="relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-4 text-left">
                          <div
                            className={`p-3 rounded-md shadow-lg !transition-colors !duration-500 ${useMemoEnabled ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}
                          >
                            {useMemoEnabled ? (
                              <Zap fill="currentColor" size={22} />
                            ) : (
                              <ZapOff size={22} />
                            )}
                          </div>
                          <div>
                            <div
                              className={`text-lg font-black ${useMemoEnabled ? "text-emerald-700 dark:text-emerald-500" : "text-rose-700 dark:text-rose-500"}`}
                            >
                              {useMemoEnabled ? "useMemo ON" : "useMemo OFF"}
                            </div>
                            <div className="text-[10px] font-bold opacity-50 uppercase tracking-widest dark:text-zinc-100">
                              Logic Optimization
                            </div>
                          </div>
                        </div>
                        <div
                          className={`w-12 h-7 rounded-full relative !transition-colors !duration-500 ${useMemoEnabled ? "bg-emerald-500" : "bg-rose-400"}`}
                        >
                          <motion.div
                            animate={{ x: useMemoEnabled ? 24 : 4 }}
                            className="absolute top-1 w-5 h-5 bg-white dark:bg-emerald-200 rounded-full shadow-sm"
                          />
                        </div>
                      </div>
                    </button>

                    {/* Search Target Slider */}
                    <div className="space-y-5 px-1">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-zinc-700 dark:text-white font-black text-xs uppercase">
                          <Binary className="text-indigo-500" size={16} /> Heavy
                          Process Configuration
                        </div>
                        <motion.span
                          key={memoComplexity}
                          className="text-xs font-mono font-bold bg-zinc-100 dark:bg-zinc-900 px-3 py-1 rounded-sm text-indigo-600 dark:text-indigo-400"
                        >
                          {memoComplexity.toLocaleString()}th Prime
                        </motion.span>
                      </div>
                      <input
                        className="w-full h-2 bg-zinc-100 rounded-full appearance-none cursor-pointer accent-indigo-600"
                        max="100000"
                        min="1000"
                        step="5000"
                        type="range"
                        value={memoComplexity}
                        onChange={(e) =>
                          setMemoComplexity(parseInt(e.target.value))
                        }
                      />
                      <p className="text-[10px] text-zinc-700 dark:text-zinc-100 italic">
                        Loop finds the {memoComplexity.toLocaleString()}th prime
                        number.
                      </p>
                    </div>

                    {/* The "Stress" Input */}
                    <div className="space-y-4">
                      <p className="text-xs font-black text-zinc-700 dark:text-zinc-100 uppercase tracking-widest px-1">
                        Trigger Heavy Process by Typing (Stress Test)
                      </p>
                      <div className="relative group">
                        <input
                          className={`text-zinc-700 dark:text-white w-full p-5 rounded-xl border-4 outline-none !transition-all text-lg font-medium ${
                            isLagging && !useMemoEnabled
                              ? "border-rose-400 bg-rose-50 ring-8 ring-rose-500/10"
                              : "border-zinc-50 bg-zinc-50 focus:border-indigo-500 focus:bg-white dark:bg-zinc-800"
                          }`}
                          placeholder="Type fast to see the lag..."
                          type="text"
                          value={memoInput}
                          onChange={(e) => setMemoInput(e.target.value)}
                        />
                        <AnimatePresence>
                          {isLagging && !useMemoEnabled && (
                            <motion.div
                              animate={{ opacity: 1, scale: 1 }}
                              className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-rose-600 font-black text-[10px] uppercase"
                              exit={{ opacity: 0 }}
                              initial={{ opacity: 0, scale: 0.8 }}
                            >
                              <Activity className="animate-pulse" size={16} />{" "}
                              Lagging
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <div className="px-2 flex items-center gap-2">
                        <div
                          className={`w-2 h-2 rounded-full ${useMemoEnabled ? "bg-emerald-500" : "bg-rose-500 animate-ping"}`}
                        />
                        <span className="text-[10px] font-bold text-zinc-500 dark:text-zinc-200 uppercase tracking-wider">
                          Thread Status:{" "}
                          {useMemoEnabled
                            ? "Safe"
                            : isLagging
                              ? "Choked"
                              : "Vulnerable"}
                        </span>
                      </div>
                    </div>

                    <motion.button
                      className={cn(
                        "hover:cursor-pointer w-full py-5 text-white rounded-xl font-black shadow-xl shadow-zinc-300 dark:shadow-zinc-950 shadow-zinc-200 flex items-center justify-center gap-3 active:bg-black !transition-colors",
                        useMemoEnabled ? "bg-emerald-600" : "bg-rose-600",
                        isLagging && !useMemoEnabled ? "animate-spin-slow" : "",
                      )}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setCount((c) => c + 1)}
                    >
                      Manual Re-render #{count}
                    </motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB: useCallback */}
          {activeTab === "callback" && (
            <motion.div
              key="callback"
              animate={{ opacity: 1, x: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10"
              exit={{ opacity: 0, x: -30 }}
              initial={{ opacity: 0, x: 30 }}
            >
              <div className="lg:col-span-5 space-y-8">
                <div className="bg-white rounded-lg p-10 shadow-2xl border border-zinc-100 space-y-10">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                      <Anchor size={24} />
                    </div>
                    <h2 className="font-black text-zinc-800 uppercase tracking-widest text-sm">
                      useCallback Lab
                    </h2>
                  </div>

                  <button
                    className={`w-full group relative overflow-hidden p-8 rounded-lg border-4 !transition-all !duration-500 ${
                      useCallbackEnabled
                        ? "border-emerald-100 bg-emerald-50/50 text-emerald-700"
                        : "border-rose-100 bg-rose-50/50 text-rose-700"
                    }`}
                    onClick={() => setUseCallbackEnabled(!useCallbackEnabled)}
                  >
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="font-black text-xl">
                        Stabilizer: {useCallbackEnabled ? "ON" : "OFF"}
                      </span>
                      <div
                        className={`w-14 h-8 rounded-full relative !transition-colors !duration-500 ${useCallbackEnabled ? "bg-emerald-500" : "bg-rose-500"}`}
                      >
                        <motion.div
                          animate={{ x: useCallbackEnabled ? 28 : 6 }}
                          className="absolute top-1.5 w-5 h-5 bg-white rounded-full shadow-md"
                        />
                      </div>
                    </div>
                  </button>

                  <div className="space-y-6">
                    <p className="text-sm text-zinc-500 font-medium leading-relaxed">
                      Toggle the stabilizer and force a parent update. Notice
                      how the Child only renders when the callback identity
                      changes.
                    </p>
                    <button
                      className="hover:cursor-pointer w-full py-6 bg-zinc-900 text-white rounded-lg font-black text-lg shadow-2xl shadow-zinc-300 flex items-center justify-center gap-3 active:scale-[0.98] !transition-all"
                      onClick={() => setCallbackCount((c) => c + 1)}
                    >
                      <RefreshCw size={20} /> Force Parent Render
                    </button>
                    <div className="text-center text-[10px] font-black text-zinc-300 uppercase tracking-widest">
                      Parent Updates: {callbackCount}
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-900 text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group">
                  <div className="relative z-10 space-y-4">
                    <h3 className="text-xl font-black flex items-center gap-2 tracking-tight">
                      <Info className="text-indigo-400" size={24} />
                      Stability Goal
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed font-medium">
                      Functions are objects. Without <code>useCallback</code>, a
                      new function is created every render, which makes child
                      components think props have changed!
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col items-center justify-center bg-zinc-50 rounded-lg p-20 border-4 border-dashed border-zinc-200 min-h-[500px]">
                <ExpensiveChild
                  label="Interrogate Child"
                  renderLog={callbackChildRenders}
                  onClick={
                    useCallbackEnabled
                      ? handleChildClick
                      : handleChildClickNoMemo
                  }
                />
                <div className="mt-12 text-center space-y-2">
                  <div
                    className={`text-xs font-bold uppercase tracking-widest ${useCallbackEnabled ? "text-emerald-600" : "text-rose-500"}`}
                  >
                    {useCallbackEnabled
                      ? "✓ Callback is cached"
                      : "⚠ Callback recreated on every render"}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB: useRef */}
          {activeTab === "ref" && (
            <motion.div
              key="ref"
              animate={{ opacity: 1, x: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10"
              exit={{ opacity: 0, x: -30 }}
              initial={{ opacity: 0, x: 30 }}
            >
              <div className="lg:col-span-5 space-y-8">
                <div className="bg-white rounded-[3rem] p-10 shadow-2xl border border-zinc-100 space-y-12">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
                      <HardDrive size={24} />
                    </div>
                    <h2 className="font-black text-zinc-800 uppercase tracking-widest text-sm">
                      useRef Lab
                    </h2>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] px-2">
                      Scenario A: DOM Access
                    </h4>
                    <div className="flex gap-4">
                      <input
                        ref={inputRef}
                        className="flex-1 p-6 rounded-lg bg-zinc-50 border-4 border-zinc-50 focus:border-indigo-500 focus:bg-white outline-none !transition-all font-medium"
                        placeholder="Direct DOM target..."
                        type="text"
                      />
                      <button
                        className="p-6 bg-indigo-600 text-white rounded-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 active:scale-95 !transition-all"
                        onClick={focusInput}
                      >
                        <Target size={24} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em] px-2">
                      Scenario B: Persistent Memory
                    </h4>
                    <button
                      className="w-full py-6 bg-zinc-50 text-zinc-700 rounded-lg font-black text-lg border-4 border-zinc-100 hover:border-indigo-200 !transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                      onClick={incrementSecret}
                    >
                      <MousePointer2 size={24} /> Increment Silent Ref
                    </button>
                    <p className="text-[10px] text-center text-zinc-400 italic">
                      Updating this does NOT cause a re-render. Check the
                      &quot;runs&quot; count above!
                    </p>
                    <button
                      className="w-full py-6 bg-zinc-900 text-white rounded-lg font-black text-lg shadow-2xl flex items-center justify-center gap-3 active:scale-[0.98] !transition-all"
                      onClick={() => setRefCount((c) => c + 1)}
                    >
                      <RefreshCw size={24} /> Sync UI Now : {refCount}
                    </button>
                  </div>
                </div>

                <div className="bg-zinc-900 text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden group">
                  <div className="relative z-10 space-y-4">
                    <h3 className="text-xl font-black flex items-center gap-2 tracking-tight">
                      <Info className="text-indigo-400" size={24} />
                      The Silent Hook
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed font-medium">
                      <code>useRef</code> lets you keep values between renders
                      without triggering an update. It&apos;s like a private
                      object property that persists for the full life of the
                      component.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-8">
                <div className="bg-white rounded-[4rem] p-20 shadow-2xl border border-zinc-100 min-h-[500px] flex flex-col items-center justify-center text-center relative overflow-hidden">
                  <motion.div
                    animate={{ rotate: 360 }}
                    className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center"
                    transition={{
                      repeat: Infinity,
                      duration: 30,
                      ease: "linear",
                    }}
                  >
                    <Waves size={800} />
                  </motion.div>

                  <div className="relative z-10 space-y-10">
                    <div className="w-32 h-32 bg-zinc-50 rounded-[3rem] flex items-center justify-center text-zinc-200 mx-auto border-4 border-zinc-100 shadow-inner">
                      <HardDrive size={64} />
                    </div>
                    <div>
                      <h3 className="text-3xl font-black text-zinc-800 mb-4 tracking-tight">
                        Silent Storage Node
                      </h3>
                      <p className="text-zinc-500 max-w-sm mx-auto leading-relaxed">
                        The value below is fetched from the Ref. It stays hidden
                        from the React lifecycle until a manual sync occurs.
                      </p>
                    </div>
                    <div className="inline-block px-16 py-10 bg-zinc-900 text-indigo-400 rounded-[3rem] font-mono text-7xl font-black shadow-2xl shadow-indigo-100">
                      {secretValueRef.current}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default App;
