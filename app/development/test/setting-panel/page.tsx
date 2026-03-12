"use client";
import React, { useState } from "react";
import {
  Layout,
  Layers,
  RotateCw,
  ArrowDownRight,
  Settings2,
  Maximize2,
  Check,
  Download,
  FileText,
  FileJson,
  Table as TableIcon,
  RotateCcw,
  Zap,
} from "lucide-react";

/**
 * CUSTOM COMPONENTS (mimicking HeroUI/NextUI style)
 * Using rounded-md as requested.
 */

const CustomSwitch = ({
  isSelected,
  onValueChange,
}: {
  isSelected: boolean;
  onValueChange: React.Dispatch<React.SetStateAction<boolean>>;
}) => (
  <button
    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none ${
      isSelected ? "bg-cyan-500" : "bg-zinc-300 dark:bg-zinc-700"
    }`}
    onClick={() => onValueChange(!isSelected)}
  >
    <span
      className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200 ${
        isSelected ? "translate-x-4.5" : "translate-x-1"
      } flex items-center justify-center`}
    >
      {isSelected ? (
        <Check className="text-cyan-600" size={8} strokeWidth={4} />
      ) : null}
    </span>
  </button>
);

const CustomSlider = ({
  value,
  onChange,
  min,
  max,
}: {
  value: number;
  onChange: React.Dispatch<React.SetStateAction<number>>;
  min: number;
  max: number;
}) => (
  <div className="relative w-full py-2">
    <input
      className="w-full h-1 bg-zinc-200 dark:bg-zinc-800 rounded-md appearance-none cursor-pointer accent-cyan-500"
      max={max}
      min={min}
      type="range"
      value={value}
      onChange={(e) => onChange(parseInt(e.target.value))}
    />
    <div className="flex justify-between w-full px-1 mt-1">
      {[...Array(max - min + 1)].map((_, i) => (
        <span key={i} className="text-[9px] text-zinc-400 font-mono font-bold">
          {min + i}
        </span>
      ))}
    </div>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState("general");
  const [maxDepth, setMaxDepth] = useState(2);
  const [isVertical, setIsVertical] = useState(false);
  const [compactMode, setCompactMode] = useState(false);
  const [includeNestedExport, setIncludeNestedExport] = useState(true);

  return (
    <div className="p-4 sm:p-8 max-w-md mx-auto bg-zinc-100 dark:bg-zinc-950 min-h-screen flex items-start justify-center">
      <div className="w-full border-none shadow-xl bg-white dark:bg-zinc-900 rounded-md overflow-hidden border border-zinc-200 dark:border-zinc-800">
        {/* Header */}
        <div className="flex flex-col items-start px-6 pt-6 pb-4 bg-zinc-50 dark:bg-zinc-900/50 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5 mb-1">
            <Settings2 className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h4 className="text-lg font-bold tracking-tight text-zinc-800 dark:text-zinc-100">
              Table Settings
            </h4>
          </div>
          <p className="text-xs text-zinc-500 font-medium">
            Customize your data view and export preferences.
          </p>
        </div>

        <div className="px-6 py-2">
          {/* Tab Navigation */}
          <div className="flex gap-1 mt-2 border-b border-zinc-100 dark:border-zinc-800">
            {[
              { id: "general", label: "General", icon: Layout },
              { id: "nesting", label: "Nesting", icon: Layers },
              { id: "export", label: "Export", icon: Download },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`flex items-center gap-2 px-3 py-2.5 text-xs font-bold transition-all relative ${
                  activeTab === tab.id
                    ? "text-cyan-600 border-b-2 border-cyan-600"
                    : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <tab.icon size={14} />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="mt-6 mb-4 min-h-[300px]">
            {activeTab === "general" && (
              <div className="space-y-5 animate-in fade-in slide-in-from-right-2 duration-300">
                {/* Orientation Toggle */}
                <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-md border border-zinc-100 dark:border-zinc-700/50">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                      <RotateCw
                        className={isVertical ? "rotate-90 text-cyan-500" : ""}
                        size={14}
                      />
                      Vertical Layout
                    </span>
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
                      Rotate columns to rows
                    </span>
                  </div>
                  <CustomSwitch
                    isSelected={isVertical}
                    onValueChange={setIsVertical}
                  />
                </div>

                {/* Compact Mode Toggle */}
                <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-md border border-zinc-100 dark:border-zinc-700/50">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                      <Zap
                        className={
                          compactMode ? "text-amber-500 fill-amber-500" : ""
                        }
                        size={14}
                      />
                      Compact Mode
                    </span>
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
                      Minimize row padding
                    </span>
                  </div>
                  <CustomSwitch
                    isSelected={compactMode}
                    onValueChange={setCompactMode}
                  />
                </div>

                <div className="space-y-3 px-1">
                  <span className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">
                    Visibility Presets
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {["Head", "Foot", "Page", "Select"].map((item) => (
                      <button
                        key={item}
                        className="py-2 rounded-md bg-zinc-100 dark:bg-zinc-800 text-[11px] font-bold text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 hover:border-cyan-500/50 transition-colors"
                      >
                        Show {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "nesting" && (
              <div className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-300">
                <div className="space-y-4 px-1">
                  <div className="flex justify-between items-center">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                        <Maximize2 className="text-cyan-500" size={14} />
                        Max Nesting Depth
                      </span>
                      <span className="text-[10px] text-zinc-400 uppercase font-bold">
                        Limits sub-table recursion
                      </span>
                    </div>
                    <span className="text-[10px] font-black bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600 dark:text-cyan-400 px-2 py-0.5 rounded-sm">
                      LEVEL {maxDepth}
                    </span>
                  </div>

                  <CustomSlider
                    max={5}
                    min={0}
                    value={maxDepth}
                    onChange={setMaxDepth}
                  />

                  <div className="p-3 bg-cyan-500/5 dark:bg-cyan-500/10 rounded-md border-l-2 border-cyan-500">
                    <p className="text-[11px] font-bold text-cyan-700 dark:text-cyan-400 italic">
                      Depth levels higher than 3 may reduce performance on
                      complex datasets.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-md border border-zinc-100 dark:border-zinc-700/50">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                      <ArrowDownRight className="text-zinc-400" size={14} />
                      Auto-Expand
                    </span>
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
                      Open sub-tables on load
                    </span>
                  </div>
                  <CustomSwitch isSelected={false} onValueChange={() => {}} />
                </div>
              </div>
            )}

            {activeTab === "export" && (
              <div className="space-y-5 animate-in fade-in slide-in-from-right-2 duration-300">
                <div className="space-y-3 px-1">
                  <span className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">
                    Choose Format
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: "CSV", icon: FileText },
                      { label: "Excel", icon: TableIcon },
                      { label: "JSON", icon: FileJson },
                    ].map((format) => (
                      <button
                        key={format.label}
                        className="flex flex-col items-center gap-2 p-3 rounded-md bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 hover:border-cyan-500 group transition-all"
                      >
                        <format.icon
                          className="text-zinc-400 group-hover:text-cyan-500 transition-colors"
                          size={18}
                        />
                        <span className="text-[10px] font-black text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-200">
                          {format.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-zinc-100 dark:bg-zinc-800" />

                <div className="flex items-center justify-between p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-md border border-zinc-100 dark:border-zinc-700/50">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                      Include Sub-Data
                    </span>
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
                      Flatten nested tables in file
                    </span>
                  </div>
                  <CustomSwitch
                    isSelected={includeNestedExport}
                    onValueChange={setIncludeNestedExport}
                  />
                </div>

                <button className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-md text-xs font-bold shadow-lg shadow-cyan-600/20 transition-all flex items-center justify-center gap-2">
                  <Download size={14} />
                  Download Export File
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
          <button className="flex items-center gap-1.5 text-[10px] font-black text-zinc-400 uppercase hover:text-red-500 transition-colors">
            <RotateCcw size={12} />
            Reset Defaults
          </button>
          <div className="flex gap-1">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1 rounded-full transition-all duration-300 ${
                  activeTab ===
                  (i === 1 ? "general" : i === 2 ? "nesting" : "export")
                    ? "w-6 bg-cyan-500"
                    : "w-2 bg-zinc-200 dark:bg-zinc-700"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
