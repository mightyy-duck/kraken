"use client";

import React, { useState } from "react";
import { Card, Button, Divider, Avatar } from "@heroui/react";

// --- GLOBAL IDENTITY (System) ---
const systemIdentity = {
  id: `SYS-${Math.floor(Math.random() * 10000)}`,
  code: "ALPHA-9",
  color: "text-emerald-500",
  bg: "bg-emerald-500/10",
};

export default function IdentityPage() {
  const [renderCount, setRenderCount] = useState(0);

  // --- LOCAL IDENTITY (Session) ---
  const sessionIdentity = {
    id: `SES-${Math.floor(Math.random() * 10000)}`,
    timestamp: new Date().toLocaleTimeString(),
    color: "text-cyan-500",
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6 md:p-12 !transition-colors !duration-500">
      <div className="max-w-4xl mx-auto space-y-10">
        {/* Header Section */}
        <header className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="h-8 w-1 bg-indigo-600 rounded-full" />
            <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-zinc-100 uppercase">
              Core{" "}
              <span className="text-indigo-600 dark:text-indigo-400">
                Session Compare
              </span>
            </h1>
          </div>
          <p className="text-zinc-500 dark:text-zinc-400 font-medium">
            Next.js 15 Scope Visualization: Global vs Local Memory Allocation.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* GLOBAL CARD: System Identity */}
          <Card className="relative p-8 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm !transition-all !duration-500 hover:border-emerald-500/50">
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                Stable
              </span>
              <div className="h-2 w-2 rounded-full bg-emerald-500 !animate-pulse" />
            </div>

            <div className="space-y-6">
              <Avatar
                isBordered
                className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600"
                color="success"
                src="https://i.pravatar.cc/150?u=system"
              />
              <div>
                <h3 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-tighter mb-1">
                  Global System ID
                </h3>
                <p className="text-4xl font-mono font-black text-zinc-900 dark:text-zinc-100">
                  {systemIdentity.id}
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-500 text-xs font-mono">
                  <span>DEPLOY_TAG:</span>
                  <span className="text-zinc-900 dark:text-zinc-300">
                    {systemIdentity.code}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* LOCAL CARD: Session Identity */}
          <Card className="relative p-8 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm !transition-all !duration-200 hover:border-cyan-500/50">
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                Volatile
              </span>
              <div className="h-2 w-2 rounded-full bg-cyan-500" />
            </div>

            <div className="space-y-6">
              <Avatar
                isBordered
                className="bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600"
                color="primary"
                src="https://i.pravatar.cc/150?u=session"
              />
              <div>
                <h3 className="text-xs font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-tighter mb-1">
                  Local Session ID
                </h3>
                <p className="text-4xl font-mono font-black text-zinc-900 dark:text-zinc-100">
                  {sessionIdentity.id}
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <div className="flex justify-between items-center text-zinc-500 dark:text-zinc-500 text-xs font-mono">
                  <span>LAST_RENDER:</span>
                  <span className="text-cyan-600 dark:text-cyan-400 !animate-appearance-in">
                    {sessionIdentity.timestamp}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Action Section */}
        <div className="flex flex-col items-center gap-6 py-8">
          <div className="flex flex-col items-center gap-2">
            <Button
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-12 shadow-xl shadow-indigo-500/20 !transition-all !duration-150 active:!scale-95"
              radius="full"
              size="lg"
              onPress={() => setRenderCount((c) => c + 1)}
            >
              TRIGGER RE-RENDER
            </Button>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">
              Force React Reconciliation
            </p>
          </div>

          <div className="grid grid-cols-3 gap-12 text-center items-center">
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase">
                State
              </p>
              <p className="text-xl font-black text-emerald-500 tracking-tighter">
                STATIC
              </p>
            </div>
            <Divider
              className="h-8 bg-zinc-200 dark:bg-zinc-800"
              orientation="vertical"
            />
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase">
                Renders
              </p>
              <p className="text-xl font-black text-indigo-600 dark:text-indigo-400 tracking-tighter">
                {renderCount}
              </p>
            </div>
          </div>
        </div>

        {/* Informational Footer */}
        <footer className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-950/20 border border-sky-100 dark:border-sky-900/30">
            <p className="text-xs text-sky-700 dark:text-sky-400 leading-relaxed">
              <strong className="block mb-1 font-bold uppercase">
                Memory Tip:
              </strong>
              Global variables stay in the <strong>Heap</strong>. They are never
              garbage collected until the tab is closed.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30">
            <p className="text-xs text-indigo-700 dark:text-indigo-400 leading-relaxed">
              <strong className="block mb-1 font-bold uppercase">
                Render Tip:
              </strong>
              Local variables live on the <strong>Stack</strong>. They are
              recreated every frame, which can impact performance if they are
              large.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
