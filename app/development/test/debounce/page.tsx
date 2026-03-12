"use client";

import React, { useState } from "react";
import { Input, Card, CardBody, Spinner, Chip } from "@heroui/react";
import { Search, Database, AlertCircle } from "lucide-react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";

import { useDebounce } from "@/hooks/use-debounce";

// Mock API Fetcher
const fetchSearchResults = async (query: string) => {
  if (!query) return [];
  const res = await fetch(`/api/test/search?q=${encodeURIComponent(query)}`);

  if (!res.ok) throw new Error("Network response was not ok");

  return res.json();
};

export default function DebounceSearchPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedQuery = useDebounce(searchTerm, 400);

  // TanStack Query Logic
  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => fetchSearchResults(debouncedQuery),
    enabled: debouncedQuery.length > 0,
    placeholderData: keepPreviousData, // Professional "smooth" transition between states
    staleTime: 1000 * 60 * 10, // Cache for 5 minutes
  });

  return (
    <div className="min-h-screen p-6 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 !transition-all !duration-500">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header Section */}
        <header className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-600 dark:text-zinc-100">
            Enterprise{" "}
            <span className="text-emerald-500 dark:text-indigo-500">
              Search
            </span>
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            Optimized for massive datasets using TanStack Query & HeroUI.
          </p>
        </header>

        {/* Search Input Card */}
        <Card className="group border-none shadow-2xl bg-zinc-50 dark:bg-zinc-900/50 backdrop-blur-md rounded-lg">
          <CardBody className="p-6">
            <Input
              fullWidth
              isClearable
              classNames={{
                inputWrapper: [
                  "border-zinc-200 dark:border-zinc-800",
                  "group-data-[focus=true]:dark:border-indigo-500",
                  "group-data-[focus=true]:border-emerald-500",
                  "!transition-all !duration-500", // Your requested priority
                ],
                label:
                  "group-data-[filled=true]:text-emerald-500 dark:text-indigo-400 font-semibold",
              }}
              endContent={
                isFetching && (
                  <Spinner
                    classNames={{
                      base: "flex items-center justify-center",
                      circle1: [
                        "border-b-emerald-500 dark:border-b-emerald-400",
                        "!transition-all !duration-500",
                      ].join(" "),
                      circle2: [
                        "border-b-emerald-500 dark:border-b-emerald-400",
                        "!transition-all !duration-500",
                      ].join(" "),
                    }}
                    size="sm"
                  />
                )
              }
              label="Systematic Query"
              placeholder="Type to search millions of records..."
              radius="lg"
              size="lg"
              startContent={<Search className="text-zinc-400" size={20} />}
              value={searchTerm}
              variant="bordered"
              onValueChange={setSearchTerm}
            />
          </CardBody>
        </Card>

        {/* Results Area */}
        <div className="relative min-h-[400px]">
          <AnimatePresence mode="popLayout">
            {isError ? (
              <motion.div
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 p-4 text-red-500 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-900"
                initial={{ opacity: 0 }}
              >
                <AlertCircle size={20} />
                <span>Error connecting to database logic.</span>
              </motion.div>
            ) : data && data.length > 0 ? (
              <div className="grid gap-3">
                {data.map((item: any, index: number) => (
                  <motion.div
                    key={item.id || index}
                    animate={{
                      opacity: isFetching ? 0.5 : 1, // Dim while fetching new data
                      x: 0,
                    }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    initial={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                  >
                    <Card
                      isPressable
                      className="w-full bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 hover:border-indigo-500/50 rounded-lg !transition-all !duration-500"
                    >
                      <CardBody className="flex-row justify-between items-center p-4">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-indigo-100 dark:bg-indigo-950/30 rounded-lg text-emerald-600 dark:text-indigo-600">
                            <Database size={18} />
                          </div>
                          <span className="font-medium">{item.title}</span>
                        </div>
                        <Chip
                          className="font-mono text-emerald-600 dark:text-indigo-400"
                          size="sm"
                          variant="flat"
                        >
                          ID: {item.id}
                        </Chip>
                      </CardBody>
                    </Card>
                  </motion.div>
                ))}
              </div>
            ) : !isLoading && debouncedQuery ? (
              <motion.p
                animate={{ opacity: 1 }}
                className="text-center text-zinc-500 py-20"
                initial={{ opacity: 0 }}
              >
                No records found for &ldquo;{debouncedQuery}&ldquo;
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
