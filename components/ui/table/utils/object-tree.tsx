"use client";
import React, {
  useState,
  useEffect,
  useRef,
  RefObject,
  MouseEvent,
} from "react";
import {
  ChevronRight,
  Copy,
  FileJson,
  CheckCheck,
  Minimize2,
  Expand,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Tooltip, Input } from "@heroui/react";

import Checkbox from "@/components/ui/form/checkbox";
import { CellData } from "@/@types/tables.types";
import { cn } from "@/utils/cn";
import { useClipboard } from "@/hooks/use-clipboard";

// --- Constants & Styles ---
const THEME = {
  string: "text-emerald-600 dark:text-emerald-400",
  number: "text-rose-600 dark:text-rose-400",
  boolean: "text-blue-500 font-bold",
  null: "text-zinc-500 italic",
  key: "text-blue-600 dark:text-blue-400 font-medium",
  bracket: "text-rose-500",
  punctuation: "text-zinc-400",
  guideLine: "border-l border-zinc-200 dark:border-zinc-700/50",
};

// --- Component: Primitive Render ---
const PrimitiveValue = ({ value }: { value: unknown }) => {
  if (value === null) return <span className={THEME.null}>null</span>;
  switch (typeof value) {
    case "string":
      return <span className={THEME.string}>&quot;{value}&quot;</span>;
    case "number":
      return <span className={THEME.number}>{value}</span>;
    case "boolean":
      return <span className={THEME.boolean}>{value ? "true" : "false"}</span>;
    default:
      return <span className="text-zinc-400">{String(value)}</span>;
  }
};

// --- Component: Complex Node (Object/Array) ---
const ComplexNode = (props: {
  childExpanded: boolean;
  data: CellData;
  depth: number;
  isExpanded?: boolean;
  isLast?: boolean;
  isScrolling: boolean;
  rootRef?: RefObject<HTMLDivElement | null>;
  keyName?: string;
}) => {
  const { copied, copy } = useClipboard();
  const [isOpen, setIsOpen] = useState(
    props.depth === 0 ? props.isExpanded : props.childExpanded,
  );

  useEffect(() => {
    setIsOpen(props.childExpanded);
  }, [props.childExpanded]);

  const isArray = Array.isArray(props.data);
  const keys = Object.keys(props.data || {});
  const isEmpty = keys.length === 0;
  const openBracket = isArray ? "[" : "{";
  const closeBracket = isArray ? "]" : "}";

  const preview = !isOpen ? (
    <span className="text-zinc-400 text-xs italic ml-2 select-none mr-2 group-hover/primitive-json-group:text-zinc-600 dark:group-hover/primitive-json-group:text-zinc-200">
      {isArray ? `Array(${keys.length})` : `${keys.length} items`}
    </span>
  ) : null;

  const handleToggle = (e: MouseEvent<HTMLButtonElement | HTMLDivElement>) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  return (
    <div className="font-mono text-sm leading-6 cursor-pointer">
      <div
        className={cn(
          "group/primitive-json-group flex items-center rounded pl-1 -ml-1 select-none !transition-background !duration-50  hover:border-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:border-zinc-200 dark:hover:border-zinc-700",
          !isOpen && "opacity-90",
        )}
      >
        <div
          className="flex items-center w-[100%]"
          role="none"
          onClick={(e: MouseEvent<HTMLDivElement>) => {
            handleToggle(e);
          }}
        >
          <div className="w-4 h-4 flex items-center mr-1 text-zinc-400 group-hover/primitive-json-group:text-zinc-500 dark:group-hover/primitive-json-group:text-zinc-200">
            {!isEmpty && (
              <ChevronRight
                className={cn(
                  "transition-transform !duration-200 ease-in-out",
                  isOpen ? "rotate-90" : "rotate-0",
                )}
                size={14}
              />
            )}
          </div>

          {props.keyName && (
            <span>
              <span className={THEME.key}>&quot;{props.keyName}&quot;</span>
              <span className={`${THEME.punctuation} mr-1`}>:</span>
            </span>
          )}

          <span className={THEME.bracket}>{openBracket}</span>

          {!isOpen && (
            <span>
              <span>{preview}</span>
              <span className={THEME.bracket}>{closeBracket}</span>
              {!props.isLast && <span className={THEME.punctuation}>,</span>}
            </span>
          )}
        </div>
        {!isOpen && (
          <Tooltip
            showArrow
            className={"bg-lime-500 text-white text-xs"}
            classNames={{
              content: "text-white text-xs py-1 px-2",
              base: [
                // arrow color
                "before:bg-lime-500",
              ],
            }}
            color="success"
            content="Copied!"
            isOpen={copied && !props.isScrolling}
            radius="sm"
            // portalContainer={rootRef.current || undefined}
          >
            <button
              className={cn(
                "flex cursor-pointer items-center opacity-0 group-hover/primitive-json-group:opacity-100 gap-1.5 p-1.25 text-xs font-medium hover:bg-zinc-300/60 dark:hover:bg-zinc-700 rounded-sm transition-colors",
                copied
                  ? "text-lime-500 opacity-100 bg-zinc-300/60 dark:bg-zinc-700"
                  : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 opacity-0",
              )}
              title="Copy Value"
              onClick={() =>
                copy(
                  typeof props.data === "string"
                    ? props.data
                    : JSON.stringify(props.data),
                )
              }
            >
              {copied ? <CheckCheck size={12} /> : <Copy size={12} />}
            </button>
          </Tooltip>
        )}
      </div>

      <AnimatePresence initial={false}>
        {isOpen && !isEmpty && (
          <motion.div
            animate="open"
            className="overflow-hidden"
            exit="collapsed"
            initial="collapsed"
            transition={{ duration: 0.2, ease: "easeInOut" }}
            variants={{
              open: { height: "auto", opacity: 1 },
              collapsed: { height: 0, opacity: 0 },
            }}
          >
            <div className="flex">
              <div className={`w-4 flex-shrink-0 ml-1.5 ${THEME.guideLine}`} />
              <div className="flex-1 min-w-0">
                {keys.map((key, idx) => {
                  const childValue =
                    props.data && props.data.hasOwnProperty(key)
                      ? props.data[key as keyof CellData]
                      : null;
                  const isLastChild = idx === keys.length - 1;

                  return (
                    <JsonEntry
                      key={`entry-${props.depth + 1}-${key}`}
                      childExpanded={props.childExpanded}
                      data={childValue}
                      depth={props.depth + 1}
                      isLast={isLastChild}
                      isScrolling={props.isScrolling}
                      keyName={key}
                      rootRef={props.rootRef}
                    />
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {isOpen && (
        <div className="pl-4 rounded px-1 -ml-1">
          <span className={THEME.bracket}>{closeBracket}</span>
          {!props.isLast && <span className={THEME.punctuation}>,</span>}
        </div>
      )}
    </div>
  );
};

// --- Component: Main Recursive Entry ---
const JsonEntry = (props: {
  childExpanded: boolean;
  data: CellData;
  depth: number;
  isExpanded?: boolean;
  isLast?: boolean;
  isScrolling: boolean;
  rootRef?: RefObject<HTMLDivElement | null>;
  keyName?: string;
}) => {
  const { data, isScrolling /*rootRef*/ } = props;
  const { copied, copy } = useClipboard();

  if (data !== null && typeof data === "object") {
    return <ComplexNode {...props} />;
  }

  return (
    <div className="group/primitive-row flex justify-between hover:bg-zinc-100 hover:border-1 hover:border-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 rounded px-1 -ml-1 font-mono text-sm leading-6  !transition-background !duration-50">
      <div className="flex pl-4 rounded px-1 -ml-1 h-fit">
        {props.keyName && (
          <>
            <span className={THEME.key}>&quot;{props.keyName}&quot;</span>
            <span className={`${THEME.punctuation} mr-2`}>:</span>
          </>
        )}
        <PrimitiveValue value={data} />
        {!props.isLast && <span className={THEME.punctuation}>,</span>}
      </div>

      <Tooltip
        showArrow
        className={cn("bg-lime-500 text-white text-xs")}
        classNames={{
          content: "text-white text-xs py-1 px-2",
          base: [
            // arrow color
            "before:bg-lime-500",
          ],
        }}
        color="success"
        content="Copied!"
        isOpen={copied && !isScrolling}
        radius="sm"
        // portalContainer={rootRef.current || undefined}
      >
        <button
          className={cn(
            "flex items-center p-1.5 opacity-0 cursor-pointer group-hover/primitive-row:opacity-100 transition-opacity flex-shrink-0 rounded-sm hover:bg-zinc-300/60 dark:hover:bg-zinc-700",
            copied
              ? "text-lime-500 opacity-100 bg-zinc-300/60 dark:bg-zinc-700"
              : " text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 opacity-0",
          )}
          onClick={() =>
            copy(
              typeof props.data === "string"
                ? props.data
                : JSON.stringify(props.data),
            )
          }
        >
          {copied ? <CheckCheck size={12} /> : <Copy size={12} />}
        </button>
      </Tooltip>
    </div>
  );
};

// --- Main Viewer Container ---
export function JsonViewer({
  data,
  colname,
  rowId,
  rootRef,
}: {
  data: CellData;
  colname: string;
  rowId: string;
  rootRef?: RefObject<HTMLDivElement | null>;
}) {
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeTab, setActiveTab] = useState("tree");
  const [indent, setIndent] = useState(2);
  const [isAllExpanded, setIsAllExpanded] = useState(false);
  const [isIndentation, setIsIndentation] = useState(true);
  const [isScrolling, setIsScrolling] = useState(false);
  const [onShowingCopyToolTip, setOnShowingCopyToolTip] =
    useState<boolean>(false);

  const { copied, copy } = useClipboard();

  const handleGlobalExpand = (expand: boolean) => {
    setIsAllExpanded(expand);
  };

  const handleInternalScroll = () => {
    if (!isScrolling) {
      setIsScrolling(true);
      setOnShowingCopyToolTip(false);
    }

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 150);
  };

  useEffect(() => {
    const scrollContainer = rootRef?.current;

    if (!scrollContainer) return;
    scrollContainer.addEventListener("scroll", handleInternalScroll);

    return () =>
      scrollContainer.removeEventListener("scroll", handleInternalScroll);
  }, [isScrolling, rootRef]);

  useEffect(() => {
    setOnShowingCopyToolTip(copied);
  }, [copied]);

  return (
    <div className="w-full border-none shadow-none bg-transparent p-2">
      <div className="p-0 flex flex-col overflow-hidden">
        {/* Header/Toolbar */}
        {/* Toolbar / Header */}
        <div className="flex flex-col  sm:flex-row  items-start sm:items-center justify-between p-3 gap-20 border border-zinc-300 dark:border-zinc-600 bg-zinc-200/80 dark:bg-zinc-800 rounded-t-md">
          {/* Left Side: Icon + Title */}
          <div className="flex items-center gap-1">
            <div className="p-1 bg-blue-100 dark:bg-blue-900/30 rounded-sm text-blue-600 dark:text-blue-400">
              <FileJson size={16} />
            </div>
            <div className="flex bg-zinc-200 dark:bg-zinc-700 rounded-md p-1">
              <button
                className={cn(
                  "px-3 py-1 text-xs font-medium rounded transition-all",
                  activeTab === "tree"
                    ? "bg-white dark:bg-zinc-600 text-zinc-900 dark:text-zinc-100 shadow-sm"
                    : "cursor-pointer bg-zinc-100/50 dark:bg-zinc-900/40 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300",
                )}
                onClick={() => setActiveTab("tree")}
              >
                Tree View
              </button>
              <button
                className={cn(
                  "px-3 py-1 text-xs font-medium rounded transition-all",
                  activeTab === "raw"
                    ? "bg-white dark:bg-zinc-600 text-zinc-900 dark:text-zinc-100 shadow-sm"
                    : "cursor-pointer bg-zinc-100/50 dark:bg-zinc-800/50 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300",
                )}
                onClick={() => setActiveTab("raw")}
              >
                Raw JSON
              </button>
            </div>
          </div>
          <div className="flex items-center ">
            {/* Right Side: Copy Button + Tabs */}
            <div className="flex items-center gap-1">
              {/* Copy All Button (Moved here) */}
              {activeTab === "tree" && (
                <>
                  <div className="flex gap-1 border-1 border-zinc-300 dark:border-zinc-600 rounded-sm p-1">
                    <Tooltip
                      key={`collapse_all-${rowId}_${colname}`}
                      className="text-zinc-500 text-xs"
                      closeDelay={0}
                      color={"default"}
                      content={"Collapse all"}
                      delay={0}
                      radius="sm"
                    >
                      <button
                        className={cn(
                          "items-center cursor-pointer p-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700 rounded !duration-100",
                        )}
                        title="CollapseTree"
                        onClick={() => {
                          // handleExpanded({ isCollapse: true });
                          handleGlobalExpand(false);
                        }}
                      >
                        <Minimize2 size={12} />
                      </button>
                    </Tooltip>

                    <Tooltip
                      key={`expand_all-${rowId}_${colname}`}
                      className="text-zinc-500 text-xs"
                      closeDelay={0}
                      color={"default"}
                      content={"Expand all"}
                      delay={0}
                      radius="sm"
                    >
                      <button
                        className={cn(
                          "items-center cursor-pointer p-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700 rounded !duration-100",
                        )}
                        title="ExpandTree"
                        onClick={() => {
                          // handleExpanded({ isCollapse: false });
                          handleGlobalExpand(true);
                        }}
                      >
                        <Expand size={12} />
                      </button>
                    </Tooltip>
                  </div>
                  <div className="h-4 w-[1px] bg-zinc-300 dark:bg-zinc-700 mx-1" />
                </>
              )}

              <Tooltip
                key={`copy_all-${rowId}_${colname}`}
                showArrow
                className={cn("bg-lime-500 text-white text-xs")}
                classNames={{
                  base: [
                    // arrow color
                    "before:bg-lime-500",
                  ],
                }}
                color={"success"}
                content={"Copied!"}
                isOpen={onShowingCopyToolTip}
                radius="sm"
              >
                <button
                  className="flex cursor-pointer items-center border-1 border-zinc-300 dark:border-zinc-600 gap-1.5 p-2 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300/60 dark:hover:bg-zinc-700 rounded-sm transition-colors"
                  title="Copy Full JSON"
                  onClick={() =>
                    copy(typeof data === "string" ? data : JSON.stringify(data))
                  }
                >
                  {onShowingCopyToolTip ? (
                    <CheckCheck className="text-lime-500" size={12} />
                  ) : (
                    <Copy size={12} />
                  )}
                </button>
              </Tooltip>
            </div>
          </div>
        </div>

        {/* Scrollable Viewport */}
        <div className="relative flex-1 overflow-auto p-6 custom-scrollbar bg-zinc-50 dark:bg-zinc-900 rounded-b-md border border-zinc-300 dark:border-zinc-600">
          {activeTab === "tree" ? (
            <div className="max-w-4xl mx-auto">
              <JsonEntry
                childExpanded={isAllExpanded}
                data={data}
                depth={0}
                isExpanded={true}
                isLast={true}
                isScrolling={isScrolling}
                rootRef={rootRef}
              />
            </div>
          ) : (
            <div className="max-w-4xl mx-auto font-mono text-sm">
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-zinc-200 dark:border-zinc-600">
                <label
                  className={cn(
                    "group flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800",
                    isIndentation
                      ? "text-zinc-900 dark:text-zinc-100"
                      : "text-zinc-500 dark:text-zinc-400",
                  )}
                  htmlFor="pretty-print-checkbox"
                >
                  <div className="relative flex items-center">
                    <Checkbox
                      id="pretty-print-checkbox"
                      isSelected={isIndentation}
                      radius="sm"
                      size="sm"
                      onChange={() => setIsIndentation((prev) => !prev)}
                    />
                  </div>
                  <span className="text-xs">Pretty Print</span>
                </label>

                {isIndentation && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400">Spaces:</span>
                    <Input
                      className="w-12 h-6"
                      classNames={{ input: "text-center text-xs" }}
                      size="sm"
                      type="number"
                      value={String(indent)}
                      variant="underlined"
                      onValueChange={(val) =>
                        setIndent(Math.max(0, Math.min(8, Number(val))))
                      }
                    />
                  </div>
                )}
              </div>
              <pre
                className={cn(
                  "custom-scrollbar text-xs p-4 bg-zinc-100 dark:bg-zinc-950/30 rounded-sm text-zinc-700 dark:text-zinc-300 overflow-x-auto selection:bg-blue-100 dark:selection:bg-blue-900/40",
                  // "[&::-webkit-scrollbar]:w-1.5",
                  // "[&::-webkit-scrollbar]:h-1.5",

                  // "[&::-webkit-scrollbar]:transition-all [&::-webkit-scrollbar]:duration-300",

                  // "[&::-webkit-scrollbar-track]:rounded-full",
                  // "[&::-webkit-scrollbar-track]:bg-zinc-200",
                  // "dark:[&::-webkit-scrollbar-track]:bg-zinc-800",

                  // "[&::-webkit-scrollbar-thumb]:rounded-full",
                  // "[&::-webkit-scrollbar-thumb]:bg-zinc-400",

                  // "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-zinc-400",
                  // "[&::-webkit-scrollbar-thumb:hover]:bg-zinc-500 [&::-webkit-scrollbar-thumb:hover]:cursor-pointer",
                )}
              >
                {JSON.stringify(data, null, isIndentation ? indent : 0)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
